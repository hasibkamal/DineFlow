import { Head, router } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { BackLink, FormDialog } from '@/Core/Admin/components/Form';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { yen } from '@/Modules/Product/admin/components/menu/format';

import { requestPrint } from '../../components/orders/columns';
import { optionLabel } from '../../components/orders/format';
import { OrderForm } from '../../components/orders/OrderForm';
import type {
    Order,
    OrderItem,
    OrderOptions,
    OrderRound,
    OrderStatus,
} from '../../types/orders/order';

interface AdminOrdersShowProps extends OrderOptions {
    order: Order;
}

interface ItemGroup {
    key: string;
    title: string;
    round: OrderRound | null;
    items: OrderItem[];
}

type Confirm = 'cancel' | 'approve' | 'decline' | 'delete';

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
    pending: { label: 'Pending', className: 'bg-[#FFF0C2] text-[#6B4700]' },
    prepare: { label: 'Pending', className: 'bg-[#FFF0C2] text-[#6B4700]' },
    'cancel-request': {
        label: 'Cancel requested',
        className: 'bg-[#FFF0C2] text-[#6B4700]',
    },
    completed: {
        label: 'Completed',
        className: 'bg-[#E3F3EA] text-[#12583A]',
    },
    canceled: {
        label: 'Cancelled',
        className: 'bg-[#FBE6E4] text-[#8E1C1C]',
    },
};

/** The order list each status belongs to, for the back link. */
const LIST: Record<OrderStatus, { label: string; status: OrderStatus }> = {
    pending: { label: 'Pending orders', status: 'pending' },
    prepare: { label: 'Pending orders', status: 'pending' },
    'cancel-request': { label: 'Cancel requests', status: 'cancel-request' },
    completed: { label: 'Completed orders', status: 'completed' },
    canceled: { label: 'Cancelled orders', status: 'canceled' },
};

const CONFIRM: Record<
    Confirm,
    { title: string; text: string; yes: string; danger: boolean }
> = {
    cancel: {
        title: 'Cancel the whole order?',
        text: 'It moves to cancelled orders and is left out of sales.',
        yes: 'Cancel order',
        danger: true,
    },
    approve: {
        title: 'Cancel the order?',
        text: 'The staff asked to cancel it. It moves to cancelled orders and is left out of sales.',
        yes: 'Cancel the order',
        danger: true,
    },
    decline: {
        title: 'Decline the cancel request?',
        text: 'The order goes back to the pending orders.',
        yes: 'Decline',
        danger: false,
    },
    delete: {
        title: 'Delete this order?',
        text: 'The order, its rounds and its items are removed. This cannot be undone.',
        yes: 'Delete order',
        danger: true,
    },
};

const lineButton =
    'inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#DADFE5] bg-white px-2 text-[15px] font-bold text-[#1B222B] hover:bg-[#F4F6F8] disabled:opacity-50';
const redLineButton = clsx(lineButton, 'text-[#C8372D]');
const mainButton =
    'inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#1F5FBF] px-4 text-[17px] font-bold text-white hover:bg-[#184C99] disabled:opacity-60';

/** Items grouped under their round, in round order; items without a known round go last. */
function groupItemsByRound(order: Order): ItemGroup[] {
    const rounds = order.rounds ?? [];
    const items = order.items ?? [];
    const roundIds = new Set(rounds.map((round) => round.id));

    const groups: ItemGroup[] = rounds.map((round, index) => ({
        key: `round-${round.id}`,
        title: `Order ${index + 1}`,
        round,
        items: items.filter((item) => item.round_id === round.id),
    }));

    const ungrouped = items.filter(
        (item) => item.round_id === null || !roundIds.has(item.round_id),
    );

    if (ungrouped.length > 0) {
        groups.push({
            key: 'ungrouped',
            title: rounds.length > 0 ? 'Other items' : 'Items',
            round: null,
            items: ungrouped,
        });
    }

    return groups;
}

function parseDate(value: string | null): Date | null {
    const date = value ? new Date(value) : null;

    return date && !isNaN(date.getTime()) ? date : null;
}

/** Date and time as the design shows it, e.g. 21 Dec 2026 · 19:53. */
function dateAndTime(value: string | null): string {
    const date = parseDate(value);

    if (!date) {
        return '—';
    }

    return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${clock(value)}`;
}

/** Hours and minutes, e.g. 19:53. */
function clock(value: string | null): string {
    return (
        parseDate(value)?.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
        }) ?? ''
    );
}

function tableName(order: Order): string {
    if (!order.table_number || order.table_number === 'Take Out') {
        return 'Take out';
    }

    return `Table ${order.table_number}`;
}

function orderTotal(order: Order, groups: ItemGroup[]): number {
    if (order.total_amount !== null && order.total_amount !== '') {
        return Number(order.total_amount);
    }

    return groups.reduce(
        (sum, group) =>
            sum + group.items.reduce((s, item) => s + Number(item.subtotal), 0),
        0,
    );
}

/**
 * One order, laid out like the order details panel of the admin design:
 * table and tracking number, when and by whom it was ordered, the payment,
 * each round's lines, and the total with the actions for its status.
 */
export default function AdminOrdersShow({
    order,
    ...options
}: AdminOrdersShowProps) {
    const { can } = usePermission();
    const [editing, setEditing] = useState(false);
    const [printing, setPrinting] = useState(false);
    const [confirm, setConfirm] = useState<Confirm | null>(null);
    const [busy, setBusy] = useState(false);

    const groups = groupItemsByRound(order);
    const status = STATUS[order.order_status];
    const list = LIST[order.order_status];
    const isOpen = ['pending', 'prepare'].includes(order.order_status);
    const canEdit = can('order.edit');
    const canDelete = can('order.delete');
    const staff =
        order.user?.name ??
        order.rounds?.find((round) => round.staff)?.staff ??
        null;

    const payments = (
        [
            ['Cash', order.cash_amount],
            ['Card', order.card_amount],
            ['PayPay', order.paypay_amount],
        ] as const
    ).filter(([, amount]) => Number(amount) > 0);

    const paymentLabel =
        order.payment_status === 'paid'
            ? order.payment_method
                ? optionLabel(options.paymentMethods, order.payment_method)
                : 'Paid'
            : 'Not paid';

    const details: [string, string][] = [
        ['Ordered', dateAndTime(order.order_date ?? order.created_at)],
        ...(staff ? [['Staff', staff] as [string, string]] : []),
        ['Payment', paymentLabel],
        ...payments.map(
            ([label, amount]) => [label, yen(amount)] as [string, string],
        ),
    ];

    const finish = () => {
        setBusy(false);
        setConfirm(null);
    };

    const setStatus = (orderStatus: OrderStatus, message: string) => {
        setBusy(true);
        router.put(
            `/admin/orders/${order.id}`,
            {
                order_status: orderStatus,
                payment_status: order.payment_status,
                table_number: order.table_number ?? '',
                payment_method: order.payment_method ?? '',
                paid_amount: order.paid_amount ?? '',
                card_amount: order.card_amount ?? '',
                cash_amount: order.cash_amount ?? '',
                paypay_amount: order.paypay_amount ?? '',
            },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(message),
                onError: () => toast.error('The order could not be updated'),
                onFinish: finish,
            },
        );
    };

    const runConfirm = () => {
        if (confirm === 'delete') {
            setBusy(true);
            router.delete(`/admin/orders/${order.id}`, {
                onSuccess: () => toast.success('Order deleted'),
                onError: () => toast.error('The order could not be deleted'),
                onFinish: finish,
            });

            return;
        }

        if (confirm === 'decline') {
            setStatus('pending', 'Cancel request declined');

            return;
        }

        setStatus('canceled', 'Order cancelled');
    };

    const print = () => {
        setPrinting(true);
        requestPrint(order, () => setPrinting(false));
    };

    const printButton = (label: string, className: string) => (
        <button
            type="button"
            className={className}
            disabled={printing}
            onClick={print}
        >
            <NavIcon name="printer" className="size-[19px]" />
            {label}
        </button>
    );

    return (
        <>
            <Head title={order.tracking_number ?? `Order #${order.id}`} />

            <div className="px-(--margin-x) pb-8">
                <BackLink
                    href={`/admin/orders?order_status=${list.status}`}
                    label={list.label}
                />

                <article className="flex max-w-[560px] flex-col rounded-[14px] border border-[#DADFE5] bg-white">
                    <header className="flex items-center gap-2.5 border-b border-[#DADFE5] px-5 py-4">
                        <div className="min-w-0 flex-1">
                            <h2 className="text-[23px] font-extrabold text-[#1B222B]">
                                {tableName(order)}
                            </h2>
                            <p className="text-sm text-[#58636F]">
                                {order.tracking_number ?? `#${order.id}`}
                            </p>
                        </div>
                        <span
                            className={clsx(
                                'rounded-lg px-[9px] py-[3px] text-[13px] font-bold whitespace-nowrap',
                                status.className,
                            )}
                        >
                            {status.label}
                        </span>
                    </header>

                    <div className="grid gap-3.5 px-5 pt-2.5 pb-5">
                        <dl>
                            {details.map(([term, value]) => (
                                <div
                                    key={term}
                                    className="flex justify-between gap-3.5 py-1.5"
                                >
                                    <dt className="text-[#58636F]">{term}</dt>
                                    <dd className="text-right font-bold text-[#1B222B] tabular-nums">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        {order.order_status === 'cancel-request' && (
                            <p className="flex items-center gap-2 rounded-[10px] bg-[#FFF6DC] px-3 py-2.5 text-sm font-semibold text-[#5F4000]">
                                <NavIcon
                                    name="requests"
                                    className="size-5 flex-none"
                                />
                                <span className="flex-1">
                                    The staff asked to cancel this order
                                </span>
                            </p>
                        )}

                        {groups.length === 0 && (
                            <p className="py-6 text-center text-[#58636F]">
                                This order has no items
                            </p>
                        )}

                        {groups.map((group) => (
                            <section key={group.key}>
                                <h3 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-[#DADFE5] pb-2 text-base font-extrabold text-[#1B222B]">
                                    {group.title}
                                    {group.round && (
                                        <>
                                            <small className="text-[13px] font-semibold text-[#58636F]">
                                                {clock(group.round.created_at)}
                                                {group.round.staff &&
                                                    group.round.staff !==
                                                        staff &&
                                                    ` · ${group.round.staff}`}
                                            </small>
                                            {isOpen && (
                                                <small
                                                    className={clsx(
                                                        'text-[13px] font-semibold',
                                                        group.round.is_printed
                                                            ? 'text-[#1E8A4C]'
                                                            : 'text-[#8A5A00]',
                                                    )}
                                                >
                                                    {group.round.is_printed
                                                        ? 'Printed'
                                                        : 'Waiting for print'}
                                                </small>
                                            )}
                                        </>
                                    )}
                                </h3>

                                {group.items.length === 0 ? (
                                    <p className="py-3 text-sm text-[#58636F]">
                                        No items in this round
                                    </p>
                                ) : (
                                    <ul>
                                        {group.items.map((item) => (
                                            <li
                                                key={item.id}
                                                className="flex min-h-[52px] items-center gap-3 border-b border-[#EBEEF2]"
                                            >
                                                <span className="min-w-6 text-[17px] font-extrabold tabular-nums">
                                                    {Number(item.quantity ?? 0)}
                                                </span>
                                                <span className="min-w-0 flex-1 leading-[1.3] font-semibold text-[#1B222B]">
                                                    {item.product_name ??
                                                        'Removed product'}
                                                    <small className="block text-sm font-medium text-[#58636F]">
                                                        {yen(item.price)}
                                                    </small>
                                                </span>
                                                <b className="min-w-16 text-right tabular-nums">
                                                    {yen(item.subtotal)}
                                                </b>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>

                    <footer className="grid gap-2.5 border-t border-[#DADFE5] px-5 pt-3.5 pb-4">
                        <div className="flex items-baseline justify-between font-bold">
                            <span>Total</span>
                            <b className="text-[26px] font-extrabold tabular-nums">
                                {yen(orderTotal(order, groups))}
                            </b>
                        </div>

                        {isOpen && canEdit && (
                            <>
                                <button
                                    type="button"
                                    className={mainButton}
                                    onClick={() => setEditing(true)}
                                >
                                    Take payment
                                </button>
                                <div className="grid grid-cols-2 gap-2.5">
                                    {printButton('Kitchen', lineButton)}
                                    <button
                                        type="button"
                                        className={lineButton}
                                        onClick={() => setEditing(true)}
                                    >
                                        <NavIcon
                                            name="edit"
                                            className="size-[19px]"
                                        />
                                        Edit order
                                    </button>
                                    <button
                                        type="button"
                                        className={clsx(
                                            redLineButton,
                                            'col-span-2',
                                        )}
                                        onClick={() => setConfirm('cancel')}
                                    >
                                        Cancel order
                                    </button>
                                </div>
                            </>
                        )}

                        {order.order_status === 'cancel-request' && canEdit && (
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-[#C8372D] px-2 text-[15px] font-bold text-white hover:bg-[#A92D25]"
                                    onClick={() => setConfirm('approve')}
                                >
                                    Cancel the order
                                </button>
                                <button
                                    type="button"
                                    className={lineButton}
                                    onClick={() => setConfirm('decline')}
                                >
                                    Decline
                                </button>
                            </div>
                        )}

                        {order.order_status === 'completed' && (
                            <>
                                {canEdit &&
                                    groups.length > 0 &&
                                    printButton('Print receipt', mainButton)}
                                <div className="grid grid-cols-2 gap-2.5">
                                    {canEdit && (
                                        <button
                                            type="button"
                                            className={lineButton}
                                            onClick={() => setEditing(true)}
                                        >
                                            Change payment
                                        </button>
                                    )}
                                    {canDelete && (
                                        <button
                                            type="button"
                                            className={clsx(
                                                redLineButton,
                                                !canEdit && 'col-span-2',
                                            )}
                                            onClick={() => setConfirm('delete')}
                                        >
                                            Delete order
                                        </button>
                                    )}
                                </div>
                            </>
                        )}

                        {order.order_status === 'canceled' && canDelete && (
                            <button
                                type="button"
                                className={redLineButton}
                                onClick={() => setConfirm('delete')}
                            >
                                Delete order
                            </button>
                        )}
                    </footer>
                </article>
            </div>

            <OrderForm
                order={editing ? order : null}
                onClose={() => setEditing(false)}
                {...options}
            />

            <FormDialog
                open={confirm !== null}
                onClose={() => !busy && setConfirm(null)}
                title={confirm ? CONFIRM[confirm].title : ''}
                description={
                    confirm
                        ? `${tableName(order)} · ${yen(orderTotal(order, groups))}`
                        : undefined
                }
            >
                {confirm && (
                    <>
                        <p className="text-[15px] text-[#58636F]">
                            {CONFIRM[confirm].text}
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                className={lineButton}
                                onClick={() => setConfirm(null)}
                            >
                                Go back
                            </button>
                            <button
                                type="button"
                                disabled={busy}
                                className={clsx(
                                    'inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[10px] px-2 text-[15px] font-bold text-white disabled:opacity-60',
                                    CONFIRM[confirm].danger
                                        ? 'bg-[#C8372D] hover:bg-[#A92D25]'
                                        : 'bg-[#1F5FBF] hover:bg-[#184C99]',
                                )}
                                onClick={runConfirm}
                            >
                                {CONFIRM[confirm].yes}
                            </button>
                        </div>
                    </>
                )}
            </FormDialog>
        </>
    );
}

AdminOrdersShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
