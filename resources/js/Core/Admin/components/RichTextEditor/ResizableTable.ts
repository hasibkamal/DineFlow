import type { Editor } from '@tiptap/core';
import Table from '@tiptap/extension-table';
import type {
    Node as ProseMirrorNode,
    NodeType,
    Schema,
} from '@tiptap/pm/model';
import type { Transaction } from '@tiptap/pm/state';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { TableMap, tableEditing } from '@tiptap/pm/tables';

import {
    availableWidthAt,
    editorContentWidth,
    storedColumnWidths,
    tableColumnResizing,
    writeColumnWidths,
} from './TableColumnResizing';

const tableHousekeepingKey = new PluginKey('rteTableHousekeeping');

/**
 * Column width for a freshly inserted table: the width of the block it lands
 * in shared evenly, less the wrapper's own border.
 */
function resolveColumnWidth(
    editor: Editor,
    cols: number,
    cellMinWidth: number,
) {
    // Same budget the resize gestures are capped against, so a fresh table
    // starts exactly as wide as dragging its edge could ever make it — and a
    // table inserted inside a cell fits that cell rather than the editor.
    const available = availableWidthAt(
        editor.view,
        editor.state.selection.from,
    );

    if (available <= 0) {
        return cellMinWidth;
    }

    return Math.max(cellMinWidth, Math.floor(available / cols));
}

function createSizedTable(
    schema: Schema,
    rows: number,
    cols: number,
    withHeaderRow: boolean,
    columnWidth: number,
) {
    const buildRow = (cellType: NodeType) => {
        const cells: ProseMirrorNode[] = [];

        for (let index = 0; index < cols; index += 1) {
            const cell = cellType.createAndFill({ colwidth: [columnWidth] });

            if (cell) {
                cells.push(cell);
            }
        }

        return schema.nodes.tableRow.createChecked(null, cells);
    };

    const tableRows: ProseMirrorNode[] = [];

    for (let index = 0; index < rows; index += 1) {
        tableRows.push(
            buildRow(
                withHeaderRow && index === 0
                    ? schema.nodes.tableHeader
                    : schema.nodes.tableCell,
            ),
        );
    }

    return schema.nodes.table.createChecked(null, tableRows);
}

/** True when the table at `pos` sits inside another table's cell. */
function isNestedTable(doc: ProseMirrorNode, pos: number) {
    const $pos = doc.resolve(pos);

    for (let depth = $pos.depth; depth > 0; depth -= 1) {
        const role = $pos.node(depth).type.spec.tableRole;

        if (role === 'cell' || role === 'header_cell') {
            return true;
        }
    }

    return false;
}

/**
 * Each column's width: the first row's entry, which is the one that gets drawn,
 * or — where that is zero or missing — the first width any other cell in the
 * column holds. `null` where no cell in the column has one.
 */
function resolveColumnWidths(table: ProseMirrorNode) {
    const map = TableMap.get(table);
    const stored = storedColumnWidths(table);
    const widths = Array.from(
        { length: map.width },
        (_, index) => stored[index] ?? null,
    );

    map.map.forEach((cellPos, index) => {
        const column = index % map.width;

        if (widths[column] !== null) {
            return;
        }

        const colwidth = table.nodeAt(cellPos)?.attrs.colwidth as
            | number[]
            | null
            | undefined;
        const width = colwidth?.[column - map.colCount(cellPos)];

        if (width) {
            widths[column] = width;
        }
    });

    return widths;
}

/**
 * Brings every sized table back to one consistent set of column widths.
 *
 * - A column with no width gets the average of the sized ones. prosemirror-tables
 *   leaves such columns behind: `addColumnAfter`/`addColumnBefore` add cells
 *   with no `colwidth`, and they — like `mergeCells` — put a *zero* into a
 *   merged cell's `colwidth` for each column it newly spans. A zero used to slip
 *   through as "sized", was then scaled up to `cellMinWidth`, and `fixTables`
 *   (which forces every cell in a column to the width most of them hold) spread
 *   that 25px down the whole column: it collapsed, and the table shrank to the
 *   left.
 * - Every cell in a column is given the same width, so `fixTables` is never
 *   left a disagreement to settle.
 * - When a column had to be given a width — one just added — and that pushes
 *   the table past the editor, the columns are scaled down to fit, so adding a
 *   column to a full-width table does not leave it running off the side. A
 *   table that was already wider than the editor keeps its width.
 *
 * Nothing is scaled just because the editor is narrow. Typing in a table on a
 * phone used to shrink every column to the phone's width and save it that way,
 * which took away the width the product details pages scroll against. A table
 * wider than the editor now keeps its widths and scrolls instead.
 *
 * Tables where *no* column is sized are left alone, so pasted HTML keeps
 * behaving the way it was authored.
 */
function normalizeColumnWidths(
    tr: Transaction,
    editorWidth: number,
    cellMinWidth: number,
) {
    const tables: { node: ProseMirrorNode; pos: number }[] = [];
    const stepsBefore = tr.steps.length;

    tr.doc.descendants((node, pos) => {
        if (node.type.spec.tableRole === 'table') {
            tables.push({ node, pos });
        }

        return true;
    });

    // Only attributes change below, so positions collected up front stay valid.
    tables.forEach(({ node, pos }) => {
        const widths = resolveColumnWidths(node);
        const sized = widths.filter((width): width is number => width !== null);

        if (!sized.length) {
            return;
        }

        const average = Math.max(
            cellMinWidth,
            Math.round(
                sized.reduce((total, width) => total + width, 0) / sized.length,
            ),
        );
        let filled = widths.map((width) => width ?? average);
        const total = filled.reduce((sum, width) => sum + width, 0);
        const sizedTotal = sized.reduce((sum, width) => sum + width, 0);
        const budget = isNestedTable(tr.doc, pos)
            ? sizedTotal
            : Math.max(editorWidth, sizedTotal);

        if (sized.length < widths.length && total > budget) {
            filled = filled.map((width) =>
                Math.max(cellMinWidth, Math.floor((width * budget) / total)),
            );
        }

        writeColumnWidths(tr, pos, node, filled);
    });

    return tr.steps.length > stepsBefore;
}

/**
 * Table with predictable resizing and somewhere to type after it.
 *
 * Stock `insertTable` creates cells with no `colwidth`, which leaves the table
 * stretched to 100% by the stylesheet. Dragging one column border then sets a
 * width on that column alone, and every remaining column silently redivides
 * what's left — so one drag appears to move all of them, and the table's own
 * width can never change. Sizing every column up front fixes both: a drag now
 * moves only the column it grabbed, with its neighbour giving up exactly the
 * space it gains — see `TableColumnResizing`.
 *
 * A table is also `isolating` and cannot hold a trailing cursor, so one sitting
 * at the end of the document leaves nowhere to type. The plugin below keeps an
 * empty paragraph after it.
 */
export const ResizableTable = Table.extend({
    addCommands() {
        return {
            ...this.parent?.(),

            insertTable:
                ({ rows = 3, cols = 3, withHeaderRow = true } = {}) =>
                ({ tr, dispatch, editor }) => {
                    const node = createSizedTable(
                        editor.schema,
                        rows,
                        cols,
                        withHeaderRow,
                        resolveColumnWidth(
                            editor,
                            cols,
                            this.options.cellMinWidth,
                        ),
                    );

                    if (dispatch) {
                        const offset = tr.selection.from + 1;

                        tr.replaceSelectionWith(node)
                            .scrollIntoView()
                            .setSelection(
                                TextSelection.near(tr.doc.resolve(offset)),
                            );
                    }

                    return true;
                },
        };
    },

    addProseMirrorPlugins() {
        const { cellMinWidth } = this.options;
        const tableName = this.name;
        const { editor } = this;

        // Deliberately not calling `this.parent?.()`: it installs
        // prosemirror-tables' own `columnResizing`, the plugin whose behaviour
        // is being replaced here. `tableColumnResizing` supplies the table node
        // view in its place.
        return [
            ...(this.options.resizable && editor.isEditable
                ? [
                      tableColumnResizing({
                          cellMinWidth,
                          handleWidth: this.options.handleWidth,
                      }),
                  ]
                : []),
            tableEditing({
                allowTableNodeSelection: this.options.allowTableNodeSelection,
            }),
            new Plugin({
                key: tableHousekeepingKey,
                // Every repair happens in this one transaction. ProseMirror
                // does not call a plugin's `appendTransaction` again for the
                // transaction that same plugin just appended, so returning one
                // fix at a time would silently drop all but the first.
                appendTransaction: (transactions, _oldState, newState) => {
                    if (
                        !transactions.some(
                            (transaction) => transaction.docChanged,
                        )
                    ) {
                        return null;
                    }

                    const { tr } = newState;
                    let changed = false;

                    if (
                        normalizeColumnWidths(
                            tr,
                            editorContentWidth(editor.view),
                            cellMinWidth,
                        )
                    ) {
                        changed = true;
                    }

                    if (tr.doc.lastChild?.type.name === tableName) {
                        tr.insert(
                            tr.doc.content.size,
                            newState.schema.nodes.paragraph.create(),
                        );
                        changed = true;
                    }

                    return changed ? tr : null;
                },
            }),
        ];
    },
});
