import { Head } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import ordersRoutes from '@/routes/admin/orders';

import {
    DeskTable,
    EmptyGrid,
    listQuery,
    Pager,
    PeriodFilter,
    SearchBox,
    useListVisit,
} from '../../components/orders/DeskGrid';
import type { DeskColumn } from '../../components/orders/DeskGrid';
import { OrderDesk, useOrderDesk } from '../../components/orders/OrderDesk';
import type { DeskActions } from '../../components/orders/OrderDesk';
import {
    ago,
    clock,
    count,
    deskStatus,
    fDate,
    fDay,
    how,
    lineQty,
    linePrice,
    nameOf,
    orderNo,
    STATUS_LABEL,
    staffName,
    chipOf,
    total,
    yen,
} from '../../composables/orders/desk';
import type {
    Order,
    OrderFilters,
    OrderOptions,
    OrderPaginated,
    OrderStats,
    StaffOption,
} from '../../types/orders/order';

interface Props extends OrderOptions {
    orders: OrderPaginated;
    stats: OrderStats;
    filters?: OrderFilters;
    staff?: StaffOption[];
}

type View = 'pending' | 'cancel-request' | 'completed' | 'canceled' | 'all';

const TITLE: Record<View, string> = {
    pending: 'Pending orders',
    'cancel-request': 'Cancel requests',
    completed: 'Completed orders',
    canceled: 'Cancelled orders',
    all: 'All orders',
};

const EMPTY: Record<View, [string, string]> = {
    pending: ['No pending orders', 'New orders from the tables show up here.'],
    'cancel-request': [
        'No cancel requests',
        'When staff ask to cancel an order, it shows up here.',
    ],
    completed: ['No completed orders', 'Try another period or staff member.'],
    canceled: ['No cancelled orders', 'Cancelled orders show up here.'],
    all: ['No orders', 'Try another search.'],
};

/** Minutes ago, kept fresh while the page is open. */
function useNow(): number {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30000);

        return () => window.clearInterval(timer);
    }, []);

    return now;
}

export default function AdminOrdersIndex({
    orders,
    filters = {},
    staff = [],
    cancelReasons,
}: Props) {
    const view: View = (filters.order_status as View | undefined) ?? 'all';
    const desk = useOrderDesk(orders.data);
    const actions = desk.actions;
    const now = useNow();
    const visit = useListVisit(ordersRoutes.index.url(), {
        ...listQuery(filters, orders.per_page),
        order_status: filters.order_status ?? undefined,
        staff: filters.staff ?? undefined,
    });
    const [emptyTitle, emptyText] = EMPTY[view];

    return (
        <>
            <Head title={TITLE[view]} />
            <div className="od transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                {view === 'completed' ? (
                    <div className="fl">
                        <PeriodFilter filters={filters} onVisit={visit} />
                        <select
                            aria-label="Staff"
                            value={filters.staff ?? ''}
                            onChange={(e) =>
                                visit({
                                    staff: e.target.value || undefined,
                                    page: undefined,
                                })
                            }
                        >
                            <option value="">All staff</option>
                            {staff.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.name}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : null}

                {view === 'cancel-request' ? (
                    orders.data.length === 0 ? (
                        <div className="card none">
                            <b>{emptyTitle}</b>
                            <span>{emptyText}</span>
                        </div>
                    ) : (
                        <div className="kgrid wide">
                            {orders.data.map((order) => (
                                <RequestCard
                                    key={order.id}
                                    order={order}
                                    actions={actions}
                                    now={now}
                                />
                            ))}
                        </div>
                    )
                ) : (
                    <div className={clsx('gridbox', `v-${view}`)}>
                        <SearchBox
                            initial={filters.search}
                            placeholder="Table, order ID or staff"
                            onSearch={(search) =>
                                visit({ search, page: undefined })
                            }
                        />
                        {orders.data.length === 0 ? (
                            <EmptyGrid
                                title={
                                    filters.search
                                        ? 'No orders found'
                                        : emptyTitle
                                }
                                text={
                                    filters.search
                                        ? 'Try another search.'
                                        : emptyText
                                }
                            />
                        ) : (
                            <DeskTable
                                rows={orders.data}
                                columns={columnsFor(view, now)}
                                filters={filters}
                                onVisit={visit}
                                onOpen={actions.open}
                                actions={(order) => (
                                    <RowActions
                                        order={order}
                                        actions={actions}
                                    />
                                )}
                            />
                        )}
                        <Pager page={orders} onVisit={visit} />
                    </div>
                )}
            </div>

            <OrderDesk desk={desk} reasons={cancelReasons} />
        </>
    );
}

AdminOrdersIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

/* ---------- the grid ---------- */

function TableCell({ order }: { order: Order }) {
    const status = deskStatus(order);
    const waiting = (order.rounds ?? []).some((round) => !round.is_printed);
    let flag: React.ReactNode = null;

    if (order.order_status === 'cancel-request') {
        flag = <small className="flag">Cancel requested</small>;
    } else if (status === 'pending' && waiting) {
        flag = <small className="wait">Waiting for print</small>;
    }

    return (
        <span className="rowlink">
            <span className={clsx('tno', status !== 'pending' && 'q')}>
                {chipOf(order)}
            </span>
            <span>
                {nameOf(order)}
                {flag}
            </span>
        </span>
    );
}

function columnsFor(view: View, now: number): DeskColumn[] {
    const table: DeskColumn = {
        key: 'table',
        label: 'Table',
        sort: 'table_number',
        main: true,
        cell: (order) => <TableCell order={order} />,
    };
    const no: DeskColumn = {
        key: 'no',
        label: 'Order ID',
        sort: 'tracking_number',
        cell: (order) => orderNo(order),
    };
    const staffCol: DeskColumn = {
        key: 'staff',
        label: 'Staff',
        sort: 'user_id',
        cell: (order) => staffName(order),
    };
    const amount = (bold: boolean): DeskColumn => ({
        key: 'amount',
        label: 'Amount',
        sort: 'total_amount',
        num: true,
        cell: (order) =>
            bold ? <b>{yen(total(order))}</b> : yen(total(order)),
    });
    const ordered: DeskColumn = {
        key: 'at',
        label: 'Order date',
        sort: 'order_date',
        cell: (order) => fDate(order.order_date ?? order.created_at),
    };

    switch (view) {
        case 'pending':
            return [
                table,
                no,
                {
                    key: 'at',
                    label: 'Time',
                    sort: 'order_date',
                    cell: (order) => (
                        <>
                            {clock(order.order_date ?? order.created_at)}{' '}
                            <small>
                                {ago(order.order_date ?? order.created_at, now)}
                            </small>
                        </>
                    ),
                },
                staffCol,
                {
                    key: 'items',
                    label: 'Items',
                    sort: 'items_quantity',
                    num: true,
                    cell: (order) => count(order),
                },
                amount(true),
            ];
        case 'completed':
            return [
                table,
                no,
                {
                    key: 'paid_at',
                    label: 'Paid',
                    sort: 'paid_at',
                    cell: (order) => (
                        <>
                            {fDay(order.paid_at ?? order.order_date)}{' '}
                            <small>
                                {clock(order.paid_at ?? order.order_date)}
                            </small>
                        </>
                    ),
                },
                staffCol,
                {
                    key: 'pay',
                    label: 'Payment',
                    sort: 'payment_method',
                    cell: (order) => how(order) || '—',
                },
                amount(true),
            ];
        case 'canceled':
            return [
                table,
                no,
                ordered,
                staffCol,
                {
                    key: 'reason',
                    label: 'Reason',
                    sort: 'cancel_reason',
                    cell: (order) => order.cancel_reason ?? '—',
                },
                amount(false),
            ];
        default:
            return [
                table,
                no,
                ordered,
                staffCol,
                {
                    key: 'status',
                    label: 'Status',
                    sort: 'order_status',
                    cell: (order) => {
                        const status = deskStatus(order);

                        return (
                            <span className={`st s-${status}`}>
                                {STATUS_LABEL[status]}
                            </span>
                        );
                    },
                },
                amount(true),
            ];
    }
}

function RowActions({
    order,
    actions,
}: {
    order: Order;
    actions: DeskActions;
}) {
    const status = deskStatus(order);
    const trash = (
        <button
            type="button"
            className="iconbtn"
            aria-label={`Delete order ${orderNo(order)}`}
            onClick={() => actions.remove(order)}
        >
            <NavIcon name="trash" className="ic" />
        </button>
    );

    if (status === 'completed') {
        return (
            <>
                <button
                    type="button"
                    className="btn line sm"
                    onClick={() => actions.receipt(order)}
                >
                    <NavIcon name="printer" className="ic" />
                    Receipt
                </button>
                {trash}
            </>
        );
    }

    if (status === 'cancelled') {
        return (
            <>
                <button
                    type="button"
                    className="btn line sm"
                    onClick={() => actions.open(order)}
                >
                    View
                </button>
                {trash}
            </>
        );
    }

    return (
        <>
            <button
                type="button"
                className="btn line sm"
                onClick={() => actions.kitchen(order)}
            >
                <NavIcon name="printer" className="ic" />
                Kitchen
            </button>
            <button
                type="button"
                className="btn line sm"
                onClick={() => actions.bill(order)}
            >
                Bill
            </button>
            <button
                type="button"
                className="btn main sm"
                onClick={() => actions.pay(order)}
            >
                Take payment
            </button>
        </>
    );
}

/* ---------- cancel requests ---------- */

function RequestCard({
    order,
    actions,
    now,
}: {
    order: Order;
    actions: DeskActions;
    now: number;
}) {
    return (
        <article className="kt req">
            <header>
                <b>{nameOf(order)}</b>
                <span>{ago(order.updated_at, now)}</span>
            </header>
            <p>
                <b>{staffName(order)}</b> asks to cancel {orderNo(order)}
            </p>
            <ul>
                {(order.items ?? []).map((item) => (
                    <li key={item.id}>
                        <b>{lineQty(item)}</b>
                        <span>{item.product_name ?? 'Removed product'}</span>
                        <span className="pr">
                            {yen(lineQty(item) * linePrice(item))}
                        </span>
                    </li>
                ))}
            </ul>
            <p className="aft hint">
                <span>Order total after cancelling</span>
                <b>{yen(0)}</b>
            </p>
            <footer>
                <button
                    type="button"
                    className="btn danger"
                    onClick={() => actions.cancel(order)}
                >
                    Cancel the items
                </button>
                <button
                    type="button"
                    className="btn line"
                    onClick={() => actions.decline(order)}
                >
                    Decline
                </button>
                <button
                    type="button"
                    className="iconbtn"
                    aria-label="View order"
                    onClick={() => actions.open(order)}
                    style={{ flex: 'none' }}
                >
                    <NavIcon name="eye" className="ic" />
                </button>
            </footer>
        </article>
    );
}
