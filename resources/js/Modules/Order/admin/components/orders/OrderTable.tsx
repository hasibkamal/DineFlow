import { Transition } from '@headlessui/react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { PrinterIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Row, Table as TableType } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Fragment, useState } from 'react';

import { Button, GhostSpinner } from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';

import type {
    Option,
    Order,
    OrderFilters,
    OrderStats,
    OrderStatus,
    PaymentStatus,
} from '../../types/orders/order';

const SORTABLE_COLUMNS = new Set([
    'tracking_number',
    'table_number',
    'total_amount',
    'payment_status',
    'order_date',
]);

const ORDER_STATUS_LABELS: { value: OrderStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'prepare', label: 'Preparing' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancel-request', label: 'Cancel requested' },
    { value: 'canceled', label: 'Cancelled' },
];

const selectClass =
    'h-11 rounded-[10px] border border-[#DADFE5] bg-white px-3 text-[15px] font-semibold text-[#1B222B] focus:border-[#1F5FBF] focus:outline-none';

interface OrderTableProps {
    table: TableType<Order>;
    rows: Row<Order>[];
    filters?: OrderFilters;
    stats: OrderStats;
    paymentStatuses: Option[];
    onToggleSort: (columnId: string) => void;
    onSearch: (value: string) => void;
    onOrderStatusChange: (status: OrderStatus | undefined) => void;
    onPaymentStatusChange: (status: PaymentStatus | undefined) => void;
    defaultSearch?: string;
    children?: ReactNode;
}

/** The order list card from the admin design: search and filters over a sortable table. */
export function OrderTable({
    table,
    rows,
    filters,
    stats,
    paymentStatuses,
    onToggleSort,
    onSearch,
    onOrderStatusChange,
    onPaymentStatusChange,
    defaultSearch,
    children,
}: OrderTableProps) {
    const [search, setSearch] = useState(defaultSearch ?? '');

    return (
        <div className="px-(--margin-x)">
            <section className="overflow-hidden rounded-[14px] border border-[#DADFE5] bg-white">
                <div className="flex flex-wrap items-center gap-2.5 p-3">
                    <label className="relative block w-full max-w-[380px]">
                        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-[#58636F]" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                table.setGlobalFilter(e.target.value);
                                onSearch(e.target.value);
                            }}
                            placeholder="Table or order ID"
                            aria-label="Search orders"
                            className="h-11 w-full rounded-[10px] border border-[#DADFE5] pr-3 pl-11 text-[16px] placeholder:text-[#8F99A4] focus:border-[#1F5FBF] focus:outline-none"
                        />
                    </label>
                    <select
                        aria-label="Order status"
                        value={filters?.order_status ?? ''}
                        onChange={(e) =>
                            onOrderStatusChange(
                                (e.target.value as OrderStatus) || undefined,
                            )
                        }
                        className={selectClass}
                    >
                        <option value="">All statuses</option>
                        {ORDER_STATUS_LABELS.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label} ({stats[status.value] ?? 0})
                            </option>
                        ))}
                    </select>
                    <select
                        aria-label="Payment"
                        value={filters?.payment_status ?? ''}
                        onChange={(e) =>
                            onPaymentStatusChange(
                                (e.target.value as PaymentStatus) || undefined,
                            )
                        }
                        className={selectClass}
                    >
                        <option value="">All payments</option>
                        {paymentStatuses.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="relative overflow-x-auto">
                    <table className="w-full text-left text-[15px] text-[#1B222B]">
                        <thead className="border-y border-[#DADFE5] bg-[#F4F6F8]">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => {
                                        const sortable = SORTABLE_COLUMNS.has(
                                            header.column.id,
                                        );
                                        const sorted =
                                            filters?.sort_by ===
                                            header.column.id
                                                ? (filters.sort_direction ??
                                                  'asc')
                                                : null;
                                        const label = header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              );

                                        return (
                                            <th
                                                key={header.id}
                                                aria-sort={
                                                    sorted === 'asc'
                                                        ? 'ascending'
                                                        : sorted === 'desc'
                                                          ? 'descending'
                                                          : undefined
                                                }
                                                className="px-3 py-2.5 text-sm font-bold whitespace-nowrap text-[#58636F]"
                                            >
                                                {sortable ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onToggleSort(
                                                                header.column
                                                                    .id,
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1 font-bold"
                                                    >
                                                        {label}
                                                        {sorted && (
                                                            <span aria-hidden="true">
                                                                {sorted ===
                                                                'asc'
                                                                    ? '▴'
                                                                    : '▾'}
                                                            </span>
                                                        )}
                                                    </button>
                                                ) : (
                                                    label
                                                )}
                                            </th>
                                        );
                                    })}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr
                                    key={row.id}
                                    className={clsx(
                                        'border-b border-[#DADFE5] hover:bg-[#F8F9FA]',
                                        row.getIsSelected() && 'bg-[#E8F0FB]',
                                    )}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-3 py-2">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {children}
            </section>
        </div>
    );
}

export function SelectedRowsActions({ table }: { table: TableType<Order> }) {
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
                            {can('order.delete') && (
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
