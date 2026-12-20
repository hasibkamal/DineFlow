import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import type { Editor } from '@tiptap/react';
import clsx from 'clsx';
import { Table as TableIcon } from 'lucide-react';
import { useState } from 'react';

import { toolbarButtonClasses } from './ToolbarButton';

/** The grid never shrinks below this, and never grows past it. */
const MIN_GRID_SIZE = 8;
const MAX_GRID_SIZE = 16;

/** Side of one cell, matching the `size-4` on the buttons themselves. */
const CELL_SIZE = '1rem';

/**
 * How many rows/columns to show for a given hovered row/column: always one
 * beyond the pointer, so there is somewhere left to move into, bounded by the
 * minimum and maximum grid size.
 */
function visibleCount(hovered: number) {
    return Math.min(MAX_GRID_SIZE, Math.max(MIN_GRID_SIZE, hovered + 1));
}

function buildCells(rows: number, cols: number) {
    return Array.from({ length: rows * cols }, (_, index) => ({
        row: Math.floor(index / cols) + 1,
        col: (index % cols) + 1,
    }));
}

interface TablePickerProps {
    editor: Editor;
    disabled?: boolean;
}

/**
 * Hover-to-size grid for inserting a table, mirroring the familiar Office-style
 * picker. The grid opens at 8×8 and grows a row/column ahead of the pointer, up
 * to 16×16, so larger tables are reachable without the picker starting out
 * needlessly big — the same way Google Docs does it.
 */
export function TablePicker({ editor, disabled }: TablePickerProps) {
    const [hovered, setHovered] = useState({ rows: 1, cols: 1 });
    const visibleRows = visibleCount(hovered.rows);
    const visibleCols = visibleCount(hovered.cols);

    return (
        <Popover className="relative">
            {({ close }) => (
                <>
                    <PopoverButton
                        disabled={disabled}
                        aria-label="Insert table"
                        title="Insert table"
                        className={toolbarButtonClasses(
                            editor.isActive('table'),
                        )}
                    >
                        <TableIcon className="size-4" />
                    </PopoverButton>

                    <PopoverPanel
                        anchor={{ to: 'bottom start', gap: 8 }}
                        className="z-100 rounded-lg border border-gray-300 bg-white p-3 shadow-lg shadow-gray-200/50 outline-none"
                    >
                        <div
                            className="grid gap-1"
                            // Fixed-size columns rather than a Tailwind
                            // `grid-cols-*` class: the count is dynamic, and
                            // pinning the cell size keeps every cell where it
                            // was as the grid grows, so the pointer doesn't
                            // land on a different cell than the one it was over.
                            style={{
                                gridTemplateColumns: `repeat(${visibleCols}, ${CELL_SIZE})`,
                            }}
                            onMouseLeave={() =>
                                setHovered({ rows: 1, cols: 1 })
                            }
                        >
                            {buildCells(visibleRows, visibleCols).map(
                                ({ row, col }) => {
                                    const isActive =
                                        row <= hovered.rows &&
                                        col <= hovered.cols;

                                    return (
                                        <button
                                            key={`${row}-${col}`}
                                            type="button"
                                            onMouseEnter={() =>
                                                setHovered({
                                                    rows: row,
                                                    cols: col,
                                                })
                                            }
                                            onClick={() => {
                                                editor
                                                    .chain()
                                                    .focus()
                                                    .insertTable({
                                                        rows: row,
                                                        cols: col,
                                                        withHeaderRow: true,
                                                    })
                                                    .run();
                                                close();
                                            }}
                                            className={clsx(
                                                'size-4 cursor-pointer rounded-xs border transition-colors',
                                                isActive
                                                    ? 'border-primary-600 bg-primary-600/20'
                                                    : 'border-gray-300 bg-gray-50',
                                            )}
                                        />
                                    );
                                },
                            )}
                        </div>
                        <p className="mt-2 text-center text-xs text-gray-600">
                            {hovered.rows} × {hovered.cols}
                        </p>
                    </PopoverPanel>
                </>
            )}
        </Popover>
    );
}
