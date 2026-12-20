import { Transition } from '@headlessui/react';
import { PrinterIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Row, Table as TableType } from '@tanstack/react-table';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Fragment, useState } from 'react';

import { Button, GhostSpinner } from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';

import type { DiningTable, TableOccupancy } from '../../types/tables/table';
import { TableCard } from './TableCard';
import { TableForm } from './TableForm';

interface TablesDataTableProps {
    table: TableType<DiningTable>;
    rows: Row<DiningTable>[];
    /** Running orders keyed by table number. */
    occupancy: Record<string, TableOccupancy>;
    children?: ReactNode;
}

const legendDot = 'size-3 rounded-[3px]';

/** The admin tables grid from the design: a legend, "Add table" and one card per table. */
export function TablesDataTable({
    table,
    rows,
    occupancy,
    children,
}: TablesDataTableProps) {
    return (
        <div className="px-(--margin-x)">
            <div className="mb-3.5 flex items-center gap-4">
                <span className="mr-auto flex gap-4 text-[15px] text-[#58636F]">
                    <span className="flex items-center gap-1.5">
                        <i className={clsx(legendDot, 'bg-[#1E8A4C]')} />
                        Empty
                    </span>
                    <span className="flex items-center gap-1.5">
                        <i className={clsx(legendDot, 'bg-[#C8372D]')} />
                        Occupied
                    </span>
                </span>
                <TableForm mode="create" />
            </div>

            <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {rows.map((row) => (
                    <TableCard
                        key={row.id}
                        row={row}
                        table={table}
                        occupancy={occupancy[row.original.number]}
                    />
                ))}
            </ul>

            {children}
        </div>
    );
}

export function SelectedRowsActions({
    table,
}: {
    table: TableType<DiningTable>;
}) {
    const [deleteLoading, setDeleteLoading] = useState(false);
    const { can } = usePermission();
    const selectedRows = table.getSelectedRowModel().rows;

    const handleDeleteRows = async () => {
        if (selectedRows.length <= 0) {
            return;
        }

        setDeleteLoading(true);
        await table.options.meta?.deleteRows?.(selectedRows);
        setDeleteLoading(false);
    };

    return (
        <Transition
            as={Fragment}
            show={table.getIsSomeRowsSelected() || table.getIsAllRowsSelected()}
            enter="transition-all duration-200"
            enterFrom="opacity-0 translate-y-4"
            enterTo="opacity-100 translate-y-0"
            leave="transition-all duration-150"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-4"
        >
            <div className="pointer-events-none sticky inset-x-0 bottom-0 z-5 flex items-center justify-end">
                <div className="w-full pt-2">
                    <div className="pointer-events-auto flex items-center justify-between rounded-lg bg-gray-800 px-3 py-2 font-medium text-gray-100 sm:px-4 sm:py-3">
                        <p>
                            <span>{selectedRows.length} Selected</span>
                            <span className="max-sm:hidden">
                                {' '}
                                from {table.getCoreRowModel().rows.length}
                            </span>
                        </p>
                        <div className="flex space-x-1.5">
                            {can('cms.table.delete') && (
                                <Button
                                    onClick={handleDeleteRows}
                                    className="w-7 gap-1.5 rounded-full px-3 py-1.5 text-xs-plus sm:w-auto sm:rounded-sm"
                                    color="error"
                                    disabled={
                                        deleteLoading ||
                                        selectedRows.length <= 0
                                    }
                                >
                                    {deleteLoading ? (
                                        <div className="flex size-4 items-center justify-center">
                                            <GhostSpinner
                                                className="size-3.5 shrink-0 border-2"
                                                variant="soft"
                                            />
                                        </div>
                                    ) : (
                                        <TrashIcon className="size-4 shrink-0" />
                                    )}
                                    <span className="max-sm:hidden">
                                        Delete
                                    </span>
                                </Button>
                            )}
                            <Button
                                className="w-7 gap-1.5 rounded-full px-3 py-1.5 text-xs-plus sm:w-auto sm:rounded-sm"
                                onClick={() => window.print()}
                            >
                                <PrinterIcon className="size-4 shrink-0" />
                                <span className="max-sm:hidden">Print</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    );
}
