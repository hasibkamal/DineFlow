import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import type { EditorState, Transaction } from '@tiptap/pm/state';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { TableMap } from '@tiptap/pm/tables';
import type { EditorView, NodeView, ViewMutationRecord } from '@tiptap/pm/view';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

/** The border being hovered, identified by the column immediately left of it. */
interface ColumnBorder {
    tablePos: number;
    columnIndex: number;
    /** True for the border after the last column — the table's own right edge. */
    isTableEdge: boolean;
}

interface ResizeState {
    border: ColumnBorder | null;
    dragging: { startX: number; widths: number[] } | null;
}

interface ColumnResizingOptions {
    cellMinWidth: number;
    handleWidth: number;
}

export const tableColumnResizingKey = new PluginKey<ResizeState>(
    'rteTableColumnResizing',
);

/**
 * How far the pointer has to travel before a press on a border counts as a drag.
 * Anything less is a click, which must never change a width.
 */
const DRAG_THRESHOLD = 3;

interface CellContext {
    cellNode: ProseMirrorNode;
    cellStart: number;
    tableNode: ProseMirrorNode;
    tablePos: number;
    tableStart: number;
}

/** Walks up from a position to the cell and the table that contains it. */
function findCellContext(state: EditorState, pos: number): CellContext | null {
    const $pos = state.doc.resolve(pos);

    for (let depth = $pos.depth; depth > 1; depth -= 1) {
        const role = $pos.node(depth).type.spec.tableRole;

        if (role === 'cell' || role === 'header_cell') {
            return {
                cellNode: $pos.node(depth),
                cellStart: $pos.before(depth),
                // cell -> row -> table
                tableNode: $pos.node(depth - 2),
                tablePos: $pos.before(depth - 2),
                tableStart: $pos.start(depth - 2),
            };
        }
    }

    return null;
}

function cellDomAround(target: EventTarget | null) {
    let node = target as HTMLElement | null;

    while (node && node.nodeName !== 'TD' && node.nodeName !== 'TH') {
        node = node.classList?.contains('ProseMirror')
            ? null
            : (node.parentNode as HTMLElement | null);
    }

    return node;
}

/**
 * The border under the pointer, or null. Both kinds count: a border between two
 * columns, and the table's own right edge (flagged `isTableEdge`), which is
 * dragged to resize the whole table rather than to redistribute space inside
 * it. The table's left edge has no handle — there is nothing to its left to
 * take width from.
 */
function borderUnderPointer(
    view: EditorView,
    event: MouseEvent,
    handleWidth: number,
): ColumnBorder | null {
    const cellDom = cellDomAround(event.target);

    if (!cellDom) {
        return null;
    }

    const { left, right } = cellDom.getBoundingClientRect();
    const nearLeftEdge = event.clientX - left <= handleWidth;
    const nearRightEdge = right - event.clientX <= handleWidth;

    if (!nearLeftEdge && !nearRightEdge) {
        return null;
    }

    const context = findCellContext(view.state, view.posAtDOM(cellDom, 0));

    if (!context) {
        return null;
    }

    const map = TableMap.get(context.tableNode);
    const firstColumn = map.colCount(context.cellStart - context.tableStart);
    const colspan = (context.cellNode.attrs.colspan as number) || 1;
    const columnIndex = nearLeftEdge
        ? firstColumn - 1
        : firstColumn + colspan - 1;

    if (columnIndex < 0 || columnIndex > map.width - 1) {
        return null;
    }

    return {
        tablePos: context.tablePos,
        columnIndex,
        isTableEdge: columnIndex === map.width - 1,
    };
}

function sum(widths: number[]) {
    return widths.reduce((total, width) => total + width, 0);
}

/**
 * Widest a table's columns may add up to inside `container` — the editor for a
 * top-level table, a cell for a nested one.
 *
 * The container's content box, less the 1px border the table's wrapper draws on
 * each side and a further 2px of slack: with `border-collapse: collapse` a table
 * renders a shade wider than the sum of its columns.
 */
function availableWidth(container: HTMLElement) {
    const style = getComputedStyle(container);
    const padding =
        (parseFloat(style.paddingLeft) || 0) +
        (parseFloat(style.paddingRight) || 0);

    return Math.max(0, container.clientWidth - padding - 4);
}

/** Widest a top-level table's columns may add up to. */
export function editorContentWidth(view: EditorView) {
    return availableWidth(view.dom);
}

/**
 * Widest a table inserted at `pos` may be: the width of the block it lands in,
 * which is the editor itself unless the caret is inside a table cell (or a list
 * item), where a table as wide as the whole editor could never fit.
 */
export function availableWidthAt(view: EditorView, pos: number) {
    const $pos = view.state.doc.resolve(pos);

    if ($pos.depth > 0) {
        const block = view.nodeDOM($pos.before($pos.depth));
        const container =
            block instanceof HTMLElement ? block.parentElement : null;

        if (container && view.dom.contains(container)) {
            return availableWidth(container);
        }
    }

    return editorContentWidth(view);
}

/**
 * Where a click on a column border should put the caret: in the cell the
 * pointer is over, at the point nearest the click inside that cell's content.
 *
 * Not `posAtCoords` at the raw point. The resize handle straddles the border,
 * so a click just inside the right-hand cell lands on the left-hand cell's
 * handle, and a hit on the handle resolves to the end of that cell — from
 * where `TextSelection.near` walks forward into whichever cell comes next.
 */
function caretPositionAt(
    view: EditorView,
    table: HTMLTableElement,
    clientX: number,
    clientY: number,
) {
    for (const row of Array.from(table.rows)) {
        for (const cell of Array.from(row.cells)) {
            const rect = cell.getBoundingClientRect();

            if (
                clientX < rect.left ||
                clientX >= rect.right ||
                clientY < rect.top ||
                clientY >= rect.bottom
            ) {
                continue;
            }

            const style = getComputedStyle(cell);
            const left = rect.left + (parseFloat(style.paddingLeft) || 0) + 1;
            const right =
                rect.right - (parseFloat(style.paddingRight) || 0) - 1;
            const top = rect.top + (parseFloat(style.paddingTop) || 0) + 1;
            const bottom =
                rect.bottom - (parseFloat(style.paddingBottom) || 0) - 1;
            const hit = view.posAtCoords({
                left: Math.min(Math.max(clientX, left), Math.max(left, right)),
                top: Math.min(Math.max(clientY, top), Math.max(top, bottom)),
            });

            return hit ? hit.pos : view.posAtDOM(cell, 0);
        }
    }

    return null;
}

function tableDomAt(view: EditorView, tablePos: number) {
    const dom = view.nodeDOM(tablePos) as HTMLElement | null;

    if (!dom) {
        return null;
    }

    return (
        dom.nodeName === 'TABLE'
            ? (dom as HTMLTableElement)
            : dom.querySelector('table')
    ) as HTMLTableElement | null;
}

/**
 * A table's column widths as its first row records them — the row both the node
 * view below and the serialized `<colgroup>` draw from — with a zero or missing
 * entry reported as `null`.
 */
export function storedColumnWidths(table: ProseMirrorNode) {
    const widths: (number | null)[] = [];

    table.firstChild?.forEach((cell) => {
        const colspan = (cell.attrs.colspan as number) || 1;
        const colwidth = cell.attrs.colwidth as number[] | null;

        for (let part = 0; part < colspan; part += 1) {
            widths.push(colwidth?.[part] || null);
        }
    });

    return widths;
}

/**
 * Writes a full set of column widths onto every cell of the table at
 * `tablePos`, one `setNodeMarkup` per cell.
 *
 * Per cell rather than per column, because a merged cell covers several
 * columns: setting them one column at a time rebuilt the cell's `colwidth` from
 * the untouched node each time, so every write after the first undid the one
 * before it. The merged cells were left disagreeing with their neighbours, and
 * prosemirror-tables' `fixTables`, which forces every cell in a column to the
 * width most of them hold, then reverted the dragged column in the unmerged rows
 * too. The drag was lost, and the table shrank to the left by whatever the
 * neighbour had given up.
 */
export function writeColumnWidths(
    tr: Transaction,
    tablePos: number,
    table: ProseMirrorNode,
    widths: number[],
) {
    const map = TableMap.get(table);
    const seen = new Set<number>();

    map.map.forEach((cellPos) => {
        if (seen.has(cellPos)) {
            return;
        }

        seen.add(cellPos);

        const cell = table.nodeAt(cellPos);

        if (!cell) {
            return;
        }

        const { left, right } = map.findCell(cellPos);
        const colwidth = widths.slice(left, right);
        const current = cell.attrs.colwidth as number[] | null;

        if (
            current?.length === colwidth.length &&
            current.every((width, index) => width === colwidth[index])
        ) {
            return;
        }

        tr.setNodeMarkup(tablePos + 1 + cellPos, undefined, {
            ...cell.attrs,
            colwidth,
        });
    });
}

/**
 * Draws `widths` onto a table's `<colgroup>`, in pixels, exactly as stored.
 *
 * A table wider than the editor — saved on a wider screen, or opened on a
 * phone — keeps those widths and its wrapper scrolls sideways, the same as on
 * the product details pages. Shrinking it to fit instead squeezed every column
 * until words broke letter by letter on small screens.
 *
 * A table with any unsized column is left to the browser's own layout, exactly
 * as TipTap's `TableView` draws it.
 */
function renderColumns(
    table: HTMLTableElement,
    colgroup: HTMLElement,
    widths: (number | null)[],
    cellMinWidth: number,
) {
    const fullySized = widths.length > 0 && widths.every((width) => width);
    const total = sum(widths.map((width) => width || cellMinWidth));

    while (colgroup.children.length < widths.length) {
        colgroup.appendChild(document.createElement('col'));
    }

    while (colgroup.children.length > widths.length) {
        colgroup.lastElementChild?.remove();
    }

    widths.forEach((width, index) => {
        const column = colgroup.children[index] as HTMLElement;

        column.style.width = width ? `${width}px` : '';
        column.style.minWidth = width ? '' : `${cellMinWidth}px`;
    });

    table.style.width = fullySized ? `${total}px` : '';
    table.style.minWidth = fullySized ? '' : `${total}px`;
}

/**
 * The table node view: the same markup as TipTap's `TableView` (a
 * `.tableWrapper` div around the table and its `<colgroup>`), with the columns
 * drawn by `renderColumns`.
 */
class SizedTableView implements NodeView {
    node: ProseMirrorNode;

    cellMinWidth: number;

    dom: HTMLDivElement;

    table: HTMLTableElement;

    colgroup: HTMLTableColElement;

    contentDOM: HTMLTableSectionElement;

    constructor(node: ProseMirrorNode, cellMinWidth: number) {
        this.node = node;
        this.cellMinWidth = cellMinWidth;
        this.dom = document.createElement('div');
        this.dom.className = 'tableWrapper';
        this.table = this.dom.appendChild(document.createElement('table'));
        this.colgroup = this.table.appendChild(
            document.createElement('colgroup'),
        );
        this.render();
        this.contentDOM = this.table.appendChild(
            document.createElement('tbody'),
        );
    }

    render() {
        renderColumns(
            this.table,
            this.colgroup,
            storedColumnWidths(this.node),
            this.cellMinWidth,
        );
    }

    update(node: ProseMirrorNode) {
        if (node.type !== this.node.type) {
            return false;
        }

        this.node = node;
        this.render();

        return true;
    }

    ignoreMutation(mutation: ViewMutationRecord) {
        return (
            mutation.type === 'attributes' &&
            (mutation.target === this.table ||
                this.colgroup.contains(mutation.target))
        );
    }
}

/**
 * The widths the table's columns are actually drawn at, read off its cells.
 *
 * Every cell edge is a column boundary, so the boundaries are collected across
 * all rows. One that no cell exposes — two columns merged in every row — is
 * placed by splitting the merged span in proportion to `weights`.
 */
function measureColumnWidths(
    dom: HTMLTableElement,
    table: ProseMirrorNode,
    map: TableMap,
    weights: (number | null)[],
) {
    const edges = new Array<number | null>(map.width + 1).fill(null);

    table.forEach((row, rowOffset, rowIndex) => {
        const rowDom = dom.rows[rowIndex];

        row.forEach((_cell, cellOffset, cellIndex) => {
            const cellDom = rowDom?.cells[cellIndex];

            if (!cellDom) {
                return;
            }

            const { left, right } = map.findCell(rowOffset + 1 + cellOffset);
            const rect = cellDom.getBoundingClientRect();

            if (edges[left] === null) {
                edges[left] = rect.left;
            }

            if (edges[right] === null) {
                edges[right] = rect.right;
            }
        });
    });

    const origin = edges[0];
    const end = edges[map.width];

    if (origin === null || end === null) {
        return null;
    }

    let known = 0;

    for (let index = 1; index <= map.width; index += 1) {
        const edge = edges[index];

        if (edge === null) {
            continue;
        }

        if (index - known > 1) {
            const start = edges[known] as number;
            const spanWeights = weights
                .slice(known, index)
                .map((weight) => weight || 1);
            const spanTotal = sum(spanWeights);
            let offset = 0;

            for (let inner = known + 1; inner < index; inner += 1) {
                offset += spanWeights[inner - known - 1];
                edges[inner] = start + ((edge - start) * offset) / spanTotal;
            }
        }

        known = index;
    }

    return Array.from({ length: map.width }, (_, index) =>
        Math.max(
            1,
            Math.round((edges[index + 1] as number) - origin) -
                Math.round((edges[index] as number) - origin),
        ),
    );
}

/**
 * The widths a drag starts from: the stored ones when every column has one,
 * and otherwise what is actually on screen.
 *
 * "Otherwise" is a table with unsized columns, which the browser lays out
 * itself. Taking stored widths for those was the collapse bug: an unsized
 * `<col>` has no width to read, so it counted as `cellMinWidth`, and a plain
 * click on a border then wrote 25px into the column — into every column, for a
 * table with none sized at all.
 *
 * Never fitted to the editor's width. On a narrow screen the table scrolls,
 * and a drag there changes only the columns at the border being dragged;
 * rewriting every column down to a phone's width is what left the details
 * pages with a table too narrow to scroll.
 */
function startingColumnWidths(
    dom: HTMLTableElement,
    table: ProseMirrorNode,
    map: TableMap,
    cellMinWidth: number,
) {
    const stored = storedColumnWidths(table);

    if (
        stored.length === map.width &&
        stored.every((width): width is number => width !== null)
    ) {
        return stored;
    }

    return (
        measureColumnWidths(dom, table, map, stored) ??
        Array.from(
            { length: map.width },
            (_, index) => stored[index] ?? cellMinWidth,
        )
    );
}

function handleDecorations(state: EditorState, border: ColumnBorder) {
    const table = state.doc.nodeAt(border.tablePos);

    if (table?.type.spec.tableRole !== 'table') {
        return DecorationSet.empty;
    }

    const map = TableMap.get(table);

    if (border.columnIndex >= map.width) {
        return DecorationSet.empty;
    }

    const tableStart = border.tablePos + 1;
    const decorations: Decoration[] = [];

    for (let row = 0; row < map.height; row += 1) {
        const index = border.columnIndex + row * map.width;
        const spansIntoNextColumn =
            border.columnIndex < map.width - 1 &&
            map.map[index] === map.map[index + 1];
        const continuedFromAbove =
            row > 0 && map.map[index] === map.map[index - map.width];

        if (spansIntoNextColumn || continuedFromAbove) {
            continue;
        }

        const cellPos = map.map[index];
        const cell = table.nodeAt(cellPos);

        if (!cell) {
            continue;
        }

        decorations.push(
            Decoration.widget(tableStart + cellPos + cell.nodeSize - 1, () => {
                const handle = document.createElement('div');
                handle.className = 'column-resize-handle';

                return handle;
            }),
        );
    }

    return DecorationSet.create(state.doc, decorations);
}

/**
 * Column resizing that moves one border at a time.
 *
 * ProseMirror's own `columnResizing` writes only the column being dragged and
 * lets the table's total width absorb the difference. With a stylesheet that
 * stretches the table, every other column then silently redivides whatever is
 * left — so one drag appears to move all of them — and with a fixed table the
 * table instead grows past the editor and the rightmost column is pushed out
 * of view.
 *
 * There are two gestures here instead, both modelled on Google Docs:
 *
 * - An *inner border* takes the space from its neighbour: one column grows and
 *   the other shrinks by the same number of pixels. The total never changes, so
 *   the table's width stays put and no other column moves.
 * - The *table's right edge* resizes the table itself, absorbed entirely by the
 *   last column. It cannot grow the table past the width its container shows
 *   (or past its current width, when it is already wider), so a drag never
 *   puts a scrollbar on a table that fit.
 *
 * Both start from the widths actually on screen (`startingColumnWidths`) and
 * finish by writing every column at once (`writeColumnWidths`), so what the
 * drag previewed is exactly what is stored. A press that never travels past
 * `DRAG_THRESHOLD` is a click: it writes nothing and just places the caret.
 */
export function tableColumnResizing({
    cellMinWidth,
    handleWidth,
}: ColumnResizingOptions) {
    return new Plugin<ResizeState>({
        key: tableColumnResizingKey,

        state: {
            init: () => ({ border: null, dragging: null }),
            apply(tr, value) {
                const meta = tr.getMeta(tableColumnResizingKey) as
                    | Partial<ResizeState>
                    | undefined;

                if (meta) {
                    return { ...value, ...meta };
                }

                if (value.border && tr.docChanged) {
                    // The pointer can rest on a border while the table changes
                    // under it — undo, a deleted column or row, the form
                    // resetting the content. A border that no longer exists
                    // is dropped: drawing its handle would read cells that
                    // are gone, and the whole editor update would throw.
                    const tablePos = tr.mapping.map(value.border.tablePos, -1);
                    const table = tr.doc.nodeAt(tablePos);
                    const width =
                        table?.type.spec.tableRole === 'table'
                            ? TableMap.get(table).width
                            : 0;

                    return {
                        ...value,
                        border:
                            value.border.columnIndex < width
                                ? {
                                      ...value.border,
                                      tablePos,
                                      isTableEdge:
                                          value.border.columnIndex ===
                                          width - 1,
                                  }
                                : null,
                    };
                }

                return value;
            },
        },

        props: {
            nodeViews: {
                table: (node) => new SizedTableView(node, cellMinWidth),
            },

            attributes(state): Record<string, string> {
                return tableColumnResizingKey.getState(state)?.border
                    ? { class: 'resize-cursor' }
                    : {};
            },

            decorations(state) {
                const { border } = tableColumnResizingKey.getState(state) ?? {};

                return border ? handleDecorations(state, border) : null;
            },

            handleDOMEvents: {
                mousemove(view, event) {
                    const pluginState = tableColumnResizingKey.getState(
                        view.state,
                    );

                    if (!view.editable || pluginState?.dragging) {
                        return false;
                    }

                    const border = borderUnderPointer(
                        view,
                        event as MouseEvent,
                        handleWidth,
                    );
                    const current = pluginState?.border ?? null;
                    const unchanged =
                        border?.tablePos === current?.tablePos &&
                        border?.columnIndex === current?.columnIndex;

                    if (!unchanged) {
                        view.dispatch(
                            view.state.tr.setMeta(tableColumnResizingKey, {
                                border,
                            }),
                        );
                    }

                    return false;
                },

                mouseleave(view) {
                    const pluginState = tableColumnResizingKey.getState(
                        view.state,
                    );

                    if (pluginState?.border && !pluginState.dragging) {
                        view.dispatch(
                            view.state.tr.setMeta(tableColumnResizingKey, {
                                border: null,
                            }),
                        );
                    }

                    return false;
                },

                mousedown(view, event) {
                    const pluginState = tableColumnResizingKey.getState(
                        view.state,
                    );
                    const border = pluginState?.border;

                    if (
                        !view.editable ||
                        !border ||
                        pluginState?.dragging ||
                        (event as MouseEvent).button !== 0
                    ) {
                        return false;
                    }

                    const table = view.state.doc.nodeAt(border.tablePos);
                    const dom = tableDomAt(view, border.tablePos);
                    const colgroup =
                        dom?.querySelector<HTMLElement>(':scope > colgroup');
                    const container = dom?.parentElement?.parentElement;

                    if (!table || !dom || !colgroup || !container) {
                        return false;
                    }

                    const { columnIndex, isTableEdge } = border;
                    const budget = availableWidth(container);
                    const widths = startingColumnWidths(
                        dom,
                        table,
                        TableMap.get(table),
                        cellMinWidth,
                    );
                    const startX = (event as MouseEvent).clientX;
                    const startWidth = widths[columnIndex];
                    const total = sum(widths);

                    // A drag stops at `cellMinWidth`, or at a column's current
                    // width when that is already narrower.
                    const narrowest = (width: number) =>
                        Math.min(cellMinWidth, width);

                    // An inner border trades space with the column on its right,
                    // so the pair's total is the ceiling. The table's own right
                    // edge has no neighbour to take from: it grows the table
                    // instead, up to whatever room its container has left — or
                    // its current width, so pressing it never shrinks a table
                    // that is already wider.
                    const widest = isTableEdge
                        ? Math.max(budget, total) - (total - startWidth)
                        : startWidth +
                          widths[columnIndex + 1] -
                          narrowest(widths[columnIndex + 1]);

                    const widthsAt = (clientX: number) => {
                        const dragged = Math.round(
                            Math.min(
                                Math.max(
                                    startWidth + clientX - startX,
                                    narrowest(startWidth),
                                ),
                                widest,
                            ),
                        );
                        const next = widths.slice();

                        next[columnIndex] = dragged;

                        if (!isTableEdge) {
                            // The neighbour gives up exactly what this column
                            // gains, so the table keeps its width throughout.
                            next[columnIndex + 1] =
                                startWidth + widths[columnIndex + 1] - dragged;
                        }

                        return next;
                    };

                    view.dispatch(
                        view.state.tr.setMeta(tableColumnResizingKey, {
                            dragging: { startX, widths },
                        }),
                    );

                    const win = view.dom.ownerDocument.defaultView ?? window;
                    let moved = false;

                    const finish = (upEvent: MouseEvent) => {
                        win.removeEventListener('mousemove', onMove);
                        win.removeEventListener('mouseup', finish);

                        const tr = view.state.tr.setMeta(
                            tableColumnResizingKey,
                            { dragging: null },
                        );
                        const currentTable = view.state.doc.nodeAt(
                            border.tablePos,
                        );

                        if (!moved) {
                            // A click, not a drag: put the caret where it
                            // landed, as a click anywhere else in the cell does.
                            const hit = caretPositionAt(
                                view,
                                dom,
                                upEvent.clientX,
                                upEvent.clientY,
                            );

                            if (hit !== null) {
                                tr.setSelection(
                                    TextSelection.near(tr.doc.resolve(hit)),
                                );
                            }
                        } else if (
                            currentTable?.type === table.type &&
                            TableMap.get(currentTable).width === widths.length
                        ) {
                            writeColumnWidths(
                                tr,
                                border.tablePos,
                                currentTable,
                                widthsAt(upEvent.clientX),
                            );
                        }

                        view.dispatch(tr);

                        if (!moved) {
                            view.focus();
                        }

                        // Nothing stored changed, so the node view will not
                        // redraw on its own; take back whatever the preview drew.
                        if (!tr.docChanged && currentTable) {
                            renderColumns(
                                dom,
                                colgroup,
                                storedColumnWidths(currentTable),
                                cellMinWidth,
                            );
                        }
                    };

                    const onMove = (moveEvent: MouseEvent) => {
                        // The button was released outside the window, where no
                        // `mouseup` reaches this page.
                        if (!moveEvent.buttons) {
                            finish(moveEvent);

                            return;
                        }

                        if (
                            !moved &&
                            Math.abs(moveEvent.clientX - startX) <
                                DRAG_THRESHOLD
                        ) {
                            return;
                        }

                        moved = true;
                        renderColumns(
                            dom,
                            colgroup,
                            widthsAt(moveEvent.clientX),
                            cellMinWidth,
                        );
                    };

                    win.addEventListener('mousemove', onMove);
                    win.addEventListener('mouseup', finish);
                    event.preventDefault();

                    return true;
                },
            },
        },
    });
}
