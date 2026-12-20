import { TextSelection } from '@tiptap/pm/state';
import { CellSelection } from '@tiptap/pm/tables';
import type { Editor } from '@tiptap/react';
import clsx from 'clsx';
import {
    Combine,
    Minus,
    Plus,
    SplitSquareHorizontal,
    Trash2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface TableContextMenuProps {
    editor: Editor;
}

interface MenuAction {
    label: string;
    icon?: ReactNode;
    run: () => boolean;
    can: () => boolean;
    danger?: boolean;
}

type MenuEntry = MenuAction | 'separator';

/**
 * Right-click menu for table cells (Notion-style table actions). Only
 * intercepts the native context menu when the click lands inside a table
 * cell — right-clicking anywhere else in the editor still shows the
 * browser's normal menu.
 */
export function TableContextMenu({ editor }: TableContextMenuProps) {
    const [position, setPosition] = useState<{ x: number; y: number } | null>(
        null,
    );
    const menuRef = useRef<HTMLDivElement>(null);
    const [placement, setPlacement] = useState<{
        top: number;
        left: number;
        maxHeight: number;
    } | null>(null);

    useEffect(() => {
        const dom = editor.view.dom;

        // ProseMirror's own mousedown handling collapses the selection to
        // wherever you click — including a right-click — before the
        // `contextmenu` event ever fires. So if cells are already
        // drag-selected and the right-click lands on one of them, intercept
        // the right mouse button's `mousedown` *in the capture phase* (which
        // runs before ProseMirror's own bubble-phase listener on the same
        // element) and stop it outright, so the multi-cell selection is
        // still there by the time `contextmenu` runs.
        const handleMouseDown = (event: MouseEvent) => {
            if (event.button !== 2) {
                return;
            }

            const target = event.target as HTMLElement | null;
            const cell = target?.closest('td, th');

            if (cell?.classList.contains('selectedCell')) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        };

        const handleContextMenu = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            const cell = target?.closest('td, th');

            if (!cell) {
                return;
            }

            event.preventDefault();

            // Only relocate the selection to the clicked cell when it
            // wasn't already part of a preserved multi-cell selection —
            // otherwise leave the CellSelection from the drag intact so
            // Merge Cells has something to act on.
            const { state } = editor.view;
            const hasExistingCellSelection =
                state.selection instanceof CellSelection &&
                cell.classList.contains('selectedCell');

            if (!hasExistingCellSelection) {
                const pos = editor.view.posAtCoords({
                    left: event.clientX,
                    top: event.clientY,
                });

                if (pos) {
                    const selection = TextSelection.near(
                        state.doc.resolve(pos.pos),
                    );

                    editor.view.dispatch(state.tr.setSelection(selection));
                }
            }

            setPosition({ x: event.clientX, y: event.clientY });
        };

        dom.addEventListener('mousedown', handleMouseDown, true);
        dom.addEventListener('contextmenu', handleContextMenu);

        return () => {
            dom.removeEventListener('mousedown', handleMouseDown, true);
            dom.removeEventListener('contextmenu', handleContextMenu);
        };
    }, [editor]);

    useEffect(() => {
        if (!position) {
            return;
        }

        const close = () => setPosition(null);
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                close();
            }
        };

        // Deliberately doesn't close on scroll — scrolling the page or the
        // editor's own content area while deciding on an action shouldn't
        // dismiss the menu.
        window.addEventListener('mousedown', close);
        window.addEventListener('resize', close);
        window.addEventListener('keydown', onKeyDown);

        return () => {
            window.removeEventListener('mousedown', close);
            window.removeEventListener('resize', close);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [position]);

    // Fit the menu to the room actually available, measured before paint. With
    // no height limit the menu simply runs off the bottom of the window: there
    // is then nothing to scroll inside it, so a wheel over it scrolls the page
    // behind instead. Capping it turns that into a scroll of the menu itself.
    useLayoutEffect(() => {
        const menu = menuRef.current;

        if (!position || !menu) {
            return;
        }

        const margin = 8;
        const { innerHeight, innerWidth } = window;
        // `scrollHeight`, not the bounding box, so the full list is measured
        // even on a re-measure when a cap is already applied.
        const naturalHeight = menu.scrollHeight;
        const spaceBelow = innerHeight - position.y - margin;
        const spaceAbove = position.y - margin;

        let top = position.y;
        let maxHeight = spaceBelow;

        // Prefer opening upwards when the click lands low enough that there is
        // more room above than below.
        if (naturalHeight > spaceBelow && spaceAbove > spaceBelow) {
            maxHeight = spaceAbove;
            top = Math.max(
                margin,
                position.y - Math.min(naturalHeight, spaceAbove),
            );
        }

        setPlacement({
            top,
            left: Math.min(position.x, innerWidth - menu.offsetWidth - margin),
            maxHeight,
        });
    }, [position]);

    if (!position) {
        return null;
    }

    const run = (action: MenuAction) => {
        action.run();
        setPosition(null);
    };

    const entries: MenuEntry[] = [
        {
            label: 'Add Column Before',
            icon: <Plus className="size-4" />,
            run: () => editor.chain().focus().addColumnBefore().run(),
            can: () => editor.can().addColumnBefore(),
        },
        {
            label: 'Add Column After',
            icon: <Plus className="size-4" />,
            run: () => editor.chain().focus().addColumnAfter().run(),
            can: () => editor.can().addColumnAfter(),
        },
        {
            label: 'Delete Column',
            icon: <Minus className="size-4" />,
            run: () => editor.chain().focus().deleteColumn().run(),
            can: () => editor.can().deleteColumn(),
        },
        'separator',
        {
            label: 'Add Row Before',
            icon: <Plus className="size-4" />,
            run: () => editor.chain().focus().addRowBefore().run(),
            can: () => editor.can().addRowBefore(),
        },
        {
            label: 'Add Row After',
            icon: <Plus className="size-4" />,
            run: () => editor.chain().focus().addRowAfter().run(),
            can: () => editor.can().addRowAfter(),
        },
        {
            label: 'Delete Row',
            icon: <Minus className="size-4" />,
            run: () => editor.chain().focus().deleteRow().run(),
            can: () => editor.can().deleteRow(),
        },
        'separator',
        {
            label: 'Merge Cells',
            icon: <Combine className="size-4" />,
            run: () => editor.chain().focus().mergeCells().run(),
            can: () => editor.can().mergeCells(),
        },
        {
            label: 'Split Cell',
            icon: <SplitSquareHorizontal className="size-4" />,
            run: () => editor.chain().focus().splitCell().run(),
            can: () => editor.can().splitCell(),
        },
        'separator',
        {
            label: 'Toggle Header Row',
            run: () => editor.chain().focus().toggleHeaderRow().run(),
            can: () => editor.can().toggleHeaderRow(),
        },
        {
            label: 'Toggle Header Column',
            run: () => editor.chain().focus().toggleHeaderColumn().run(),
            can: () => editor.can().toggleHeaderColumn(),
        },
        {
            label: 'Toggle Header Cell',
            run: () => editor.chain().focus().toggleHeaderCell().run(),
            can: () => editor.can().toggleHeaderCell(),
        },
        'separator',
        {
            label: 'Delete Table',
            icon: <Trash2 className="size-4" />,
            run: () => editor.chain().focus().deleteTable().run(),
            can: () => editor.can().deleteTable(),
            danger: true,
        },
    ];

    return createPortal(
        <div
            ref={menuRef}
            // `overscroll-contain` stops the page taking over once the menu has
            // been scrolled to either end.
            className="custom-scrollbar fixed z-100 w-56 overflow-y-auto overscroll-contain rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg shadow-gray-200/50"
            style={{
                top: placement?.top ?? position.y,
                left: placement?.left ?? position.x,
                maxHeight: placement?.maxHeight,
            }}
            onMouseDown={(event) => event.stopPropagation()}
        >
            <p className="px-3 pt-1 pb-2 text-xs font-semibold text-gray-500">
                Table Actions
            </p>

            {entries.map((entry, index) => {
                if (entry === 'separator') {
                    return (
                        <div
                            key={`separator-${index}`}
                            className="my-1.5 border-t border-gray-100"
                        />
                    );
                }

                const disabled = !entry.can();

                return (
                    <button
                        key={entry.label}
                        type="button"
                        disabled={disabled}
                        onClick={() => run(entry)}
                        className={clsx(
                            'flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm transition-colors',
                            disabled
                                ? 'cursor-not-allowed text-gray-300'
                                : entry.danger
                                  ? 'cursor-pointer text-error hover:bg-error/10'
                                  : 'cursor-pointer text-gray-700 hover:bg-gray-100',
                        )}
                    >
                        {entry.icon && (
                            <span className="flex size-4 shrink-0 items-center justify-center">
                                {entry.icon}
                            </span>
                        )}
                        <span>{entry.label}</span>
                    </button>
                );
            })}
        </div>,
        document.body,
    );
}
