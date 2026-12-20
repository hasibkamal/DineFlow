import { PrinterIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Link, router } from '@inertiajs/react';
import type { CellContext, ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import { useState } from 'react';
import { toast } from 'sonner';

import { ConfirmModal, Highlight } from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { ensureString } from '@/Core/Admin/utils/misc';

import { yen } from '@/Modules/Product/admin/components/menu/format';

import type { Order } from '../../types/orders/order';
import { formatDateTime } from './format';

/** Flags the order for printing. */
export function requestPrint(order: Order, onFinish?: () => void) {
    router.post(
        `/admin/orders/${order.id}/print-request`,
        {},
        {
            preserveScroll: true,
            onSuccess: () =>
                toast.success(`Print requested for ${order.tracking_number}`),
            onError: () => toast.error('Failed to request print'),
            onFinish,
        },
    );
}

const TAKEOUT = 'Take Out';
const OPEN_STATUSES = new Set(['pending', 'prepare', 'cancel-request']);

const actionButton =
    'inline-flex min-h-10 items-center gap-2 rounded-[9px] border border-[#DADFE5] bg-white px-3 text-[15px] font-bold whitespace-nowrap text-[#1B222B] hover:bg-[#F4F6F8] disabled:opacity-50';

/** Hours and minutes, e.g. 19:53. */
function clockTime(value: string | null): string {
    const date = value ? new Date(value) : null;

    return date && !isNaN(date.getTime())
        ? date.toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
          })
        : '-';
}

function minutesSince(value: string): number {
    return Math.max(
        0,
        Math.round((Date.now() - new Date(value).getTime()) / 60_000),
    );
}

/** The line under the table name: what the order is waiting on. */
function orderNote(order: Order): { text: string; className: string } | null {
    if (order.order_status === 'cancel-request') {
        return { text: 'Cancel requested', className: 'text-[#C8372D]' };
    }

    if (order.order_status === 'canceled') {
        return { text: 'Cancelled', className: 'text-[#C8372D]' };
    }

    if (order.print_request && OPEN_STATUSES.has(order.order_status)) {
        return { text: 'Waiting for print', className: 'text-[#8A5A00]' };
    }

    if (order.order_status === 'prepare') {
        return { text: 'Preparing', className: 'text-[#1F5FBF]' };
    }

    return null;
}

function TableCell({ row }: CellContext<Order, unknown>) {
    const order = row.original;
    const isTakeout = order.table_number === TAKEOUT;
    const note = orderNote(order);
    const isOpen = OPEN_STATUSES.has(order.order_status);

    return (
        <Link
            href={`/admin/orders/${order.id}`}
            className="flex items-center gap-2.5"
        >
            <span
                className={clsx(
                    'grid size-10 shrink-0 place-items-center rounded-[9px] text-[15px] font-extrabold text-white',
                    isOpen ? 'bg-[#C8372D]' : 'bg-[#58636F]',
                )}
            >
                {isTakeout ? 'TO' : (order.table_number ?? '-')}
            </span>
            <span className="leading-tight whitespace-nowrap">
                <b className="block font-bold text-[#1B222B]">
                    {isTakeout
                        ? 'Takeout'
                        : order.table_number
                          ? `Table ${order.table_number}`
                          : 'No table'}
                </b>
                {note && (
                    <small
                        className={clsx(
                            'text-sm font-medium whitespace-nowrap',
                            note.className,
                        )}
                    >
                        {note.text}
                    </small>
                )}
            </span>
        </Link>
    );
}

function OrderNumberCell({ row, column, table }: CellContext<Order, unknown>) {
    const globalQuery = ensureString(table.getState().globalFilter);
    const columnQuery = ensureString(column.getFilterValue());
    const order = row.original;

    return (
        <Link
            href={`/admin/orders/${order.id}`}
            className="whitespace-nowrap tabular-nums hover:text-[#1F5FBF] hover:underline"
        >
            <Highlight query={[globalQuery, columnQuery]}>
                {order.tracking_number ?? `#${order.id}`}
            </Highlight>
        </Link>
    );
}

function TimeCell({ row }: CellContext<Order, unknown>) {
    const order = row.original;
    const placed = order.order_date ?? order.created_at;

    return (
        <span
            className="whitespace-nowrap tabular-nums"
            title={formatDateTime(placed)}
        >
            {clockTime(placed)}
            {OPEN_STATUSES.has(order.order_status) && placed && (
                <small className="ml-1 text-sm text-[#58636F]">
                    {minutesSince(placed)} min
                </small>
            )}
        </span>
    );
}

function StaffCell({ row }: CellContext<Order, unknown>) {
    return (
        <span className="whitespace-nowrap">
            {row.original.user?.name ?? '-'}
        </span>
    );
}

function ItemsCell({ row }: CellContext<Order, unknown>) {
    return (
        <span className="block text-right tabular-nums">
            {row.original.items_count ?? 0}
        </span>
    );
}

function AmountCell({ getValue }: CellContext<Order, unknown>) {
    return (
        <b className="font-bold whitespace-nowrap tabular-nums">
            {yen(getValue() as string | null)}
        </b>
    );
}

function PaymentStatusCell({ row }: CellContext<Order, unknown>) {
    const paid = row.original.payment_status === 'paid';

    return (
        <span
            className={clsx(
                'rounded-[7px] px-2 py-0.5 text-sm font-bold',
                paid
                    ? 'bg-[#E3F4EA] text-[#1E8A4C]'
                    : 'bg-[#FCE9E7] text-[#C8372D]',
            )}
        >
            {paid ? 'Paid' : 'Unpaid'}
        </span>
    );
}

function ActionsCell({ row, table }: CellContext<Order, unknown>) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [confirmDeleteLoading, setConfirmDeleteLoading] = useState(false);
    const [printing, setPrinting] = useState(false);
    const { can } = usePermission();
    const order = row.original;
    const unpaid =
        order.payment_status !== 'paid' && order.order_status !== 'canceled';

    const handleDelete = () => {
        setConfirmDeleteLoading(true);
        table.options.meta?.deleteRow?.(row, {
            onFinish: () => {
                setConfirmDeleteLoading(false);
                setDeleteModalOpen(false);
            },
        });
    };

    return (
        <>
            <div className="flex justify-end gap-1.5">
                {can('order.edit') && (
                    <button
                        type="button"
                        className={actionButton}
                        disabled={printing}
                        onClick={() => {
                            setPrinting(true);
                            requestPrint(order, () => setPrinting(false));
                        }}
                    >
                        <PrinterIcon className="size-[18px] stroke-2" />
                        Kitchen
                    </button>
                )}
                {can('order.view') && (
                    <Link
                        href={`/admin/orders/${order.id}`}
                        className={actionButton}
                    >
                        View
                    </Link>
                )}
                {can('order.edit') && (
                    <button
                        type="button"
                        onClick={() => table.options.meta?.editRow?.(row)}
                        className={clsx(
                            actionButton,
                            unpaid &&
                                'border-[#1F5FBF]! bg-[#1F5FBF]! text-white hover:bg-[#184C99]!',
                        )}
                    >
                        {unpaid ? 'Take payment' : 'Edit'}
                    </button>
                )}
                {can('order.delete') && (
                    <button
                        type="button"
                        aria-label="Delete order"
                        className={clsx(actionButton, 'px-2.5 text-[#C8372D]')}
                        onClick={() => setDeleteModalOpen(true)}
                    >
                        <TrashIcon className="size-[18px] stroke-2" />
                    </button>
                )}
            </div>

            <ConfirmModal
                show={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onOk={handleDelete}
                confirmLoading={confirmDeleteLoading}
                messages={{
                    pending: {
                        title: 'Delete Order',
                        description: `Are you sure you want to delete order ${order.tracking_number ?? order.id}, with its rounds and items?`,
                    },
                }}
            />
        </>
    );
}

export const columns: ColumnDef<Order>[] = [
    {
        id: 'table_number',
        accessorKey: 'table_number',
        header: 'Table',
        cell: TableCell,
    },
    {
        id: 'tracking_number',
        accessorKey: 'tracking_number',
        header: 'Tracking number',
        cell: OrderNumberCell,
    },
    {
        id: 'order_date',
        accessorKey: 'order_date',
        header: 'Time',
        cell: TimeCell,
    },
    {
        id: 'staff',
        header: 'Staff',
        cell: StaffCell,
    },
    {
        id: 'items',
        header: () => <span className="block text-right">Items</span>,
        cell: ItemsCell,
    },
    {
        id: 'total_amount',
        accessorKey: 'total_amount',
        header: 'Amount',
        cell: AmountCell,
    },
    {
        id: 'payment_status',
        accessorKey: 'payment_status',
        header: 'Payment',
        cell: PaymentStatusCell,
    },
    {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ActionsCell,
    },
];
