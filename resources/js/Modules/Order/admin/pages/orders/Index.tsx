import { Head, router } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import ordersRoutes from '@/routes/admin/orders';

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
    orderNo,
    STATUS_LABEL,
    staffName,
    tableChip,
    tableName,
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

const PERIODS: Array<[string, string]> = [
    ['today', 'Today'],
    ['yesterday', 'Yesterday'],
    ['7', 'Last 7 days'],
    ['15', 'Last 15 days'],
    ['month', 'This month'],
    ['90', 'Last 3 months'],
    ['180', 'Last 6 months'],
    ['year', 'This year'],
    ['custom', 'Choose dates'],
];

interface Column {
    key: string;
    label: string;
    sort?: string;
    num?: boolean;
    cell: (order: Order) => React.ReactNode;
}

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
    const [search, setSearch] = useState(filters.search ?? '');
    const searchTimer = useRef<number | undefined>(undefined);

    const visit = (
        patch: Partial<Record<keyof OrderFilters | 'page', unknown>>,
    ) => {
        const query: Record<string, unknown> = {
            order_status: filters.order_status ?? undefined,
            search: filters.search || undefined,
            period: filters.period ?? undefined,
            from: filters.period === 'custom' ? filters.from : undefined,
            to: filters.period === 'custom' ? filters.to : undefined,
            staff: filters.staff ?? undefined,
            sort_by: filters.sort_by,
            sort_direction: filters.sort_direction,
            per_page: orders.per_page !== 20 ? orders.per_page : undefined,
            ...patch,
        };

        Object.keys(query).forEach((key) => {
            if (
                query[key] === undefined ||
                query[key] === null ||
                query[key] === ''
            ) {
                delete query[key];
            }
        });

        router.get(ordersRoutes.index.url(), query as Record<string, string>, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const onSearch = (value: string) => {
        setSearch(value);
        window.clearTimeout(searchTimer.current);
        searchTimer.current = window.setTimeout(
            () => visit({ search: value, page: undefined }),
            300,
        );
    };

    const sortBy = (key: string) =>
        visit({
            sort_by: key,
            sort_direction:
                filters.sort_by === key && filters.sort_direction === 'asc'
                    ? 'desc'
                    : 'asc',
            page: undefined,
        });

    const columns = columnsFor(view, now);
    const [emptyTitle, emptyText] = EMPTY[view];

    return (
        <>
            <Head title={TITLE[view]} />
            <div className="od transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                {view === 'completed' ? (
                    <div className="fl">
                        <div className="period">
                            <select
                                aria-label="Period"
                                value={filters.period ?? '7'}
                                onChange={(e) =>
                                    visit({
                                        period: e.target.value,
                                        page: undefined,
                                    })
                                }
                            >
                                {PERIODS.map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                            {filters.period === 'custom' ? (
                                <>
                                    <input
                                        type="date"
                                        aria-label="From"
                                        value={filters.from ?? ''}
                                        onChange={(e) =>
                                            visit({
                                                from: e.target.value,
                                                page: undefined,
                                            })
                                        }
                                    />
                                    <input
                                        type="date"
                                        aria-label="To"
                                        value={filters.to ?? ''}
                                        onChange={(e) =>
                                            visit({
                                                to: e.target.value,
                                                page: undefined,
                                            })
                                        }
                                    />
                                </>
                            ) : null}
                        </div>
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
                        <div className="gtools">
                            <div className="find">
                                <NavIcon name="search" className="ic" />
                                <input
                                    type="search"
                                    placeholder="Table, order ID or staff"
                                    aria-label="Search orders"
                                    value={search}
                                    onChange={(e) => onSearch(e.target.value)}
                                />
                                {search ? (
                                    <button
                                        type="button"
                                        className="iconbtn"
                                        aria-label="Clear search"
                                        onClick={() => onSearch('')}
                                    >
                                        <NavIcon name="close" className="ic" />
                                    </button>
                                ) : null}
                            </div>
                        </div>

                        {orders.data.length === 0 ? (
                            <div className="none">
                                <b>
                                    {filters.search
                                        ? 'No orders found'
                                        : emptyTitle}
                                </b>
                                <span>
                                    {filters.search
                                        ? 'Try another search.'
                                        : emptyText}
                                </span>
                            </div>
                        ) : (
                            <div className="twrap">
                                <table>
                                    <thead>
                                        <tr>
                                            {columns.map((column) => (
                                                <th
                                                    key={column.key}
                                                    className={clsx(
                                                        `k-${column.key}`,
                                                        column.num && 'num',
                                                    )}
                                                >
                                                    {column.sort ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                sortBy(
                                                                    column.sort!,
                                                                )
                                                            }
                                                        >
                                                            {column.label}
                                                            {filters.sort_by ===
                                                            column.sort ? (
                                                                <NavIcon
                                                                    name={
                                                                        filters.sort_direction ===
                                                                        'asc'
                                                                            ? 'up'
                                                                            : 'down'
                                                                    }
                                                                    className="ic"
                                                                />
                                                            ) : null}
                                                        </button>
                                                    ) : (
                                                        column.label
                                                    )}
                                                </th>
                                            ))}
                                            <th>
                                                <span className="sr-only">
                                                    Actions
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.data.map((order) => (
                                            <tr
                                                key={order.id}
                                                className="click"
                                                onClick={() =>
                                                    actions.open(order)
                                                }
                                            >
                                                {columns.map((column) => (
                                                    <td
                                                        key={column.key}
                                                        data-l={column.label}
                                                        className={clsx(
                                                            `k-${column.key}`,
                                                            column.key ===
                                                                'table' &&
                                                                'main',
                                                            column.num && 'num',
                                                        )}
                                                    >
                                                        {column.cell(order)}
                                                    </td>
                                                ))}
                                                <td
                                                    className="acts"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    <RowActions
                                                        order={order}
                                                        actions={actions}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <Pager orders={orders} onVisit={visit} />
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
                {tableChip(order.table_number)}
            </span>
            <span>
                {tableName(order.table_number)}
                {flag}
            </span>
        </span>
    );
}

function columnsFor(view: View, now: number): Column[] {
    const table: Column = {
        key: 'table',
        label: 'Table',
        sort: 'table_number',
        cell: (order) => <TableCell order={order} />,
    };
    const no: Column = {
        key: 'no',
        label: 'Order ID',
        sort: 'tracking_number',
        cell: (order) => orderNo(order),
    };
    const staffCol: Column = {
        key: 'staff',
        label: 'Staff',
        sort: 'user_id',
        cell: (order) => staffName(order),
    };
    const amount = (bold: boolean): Column => ({
        key: 'amount',
        label: 'Amount',
        sort: 'total_amount',
        num: true,
        cell: (order) =>
            bold ? <b>{yen(total(order))}</b> : yen(total(order)),
    });
    const ordered: Column = {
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

function Pager({
    orders,
    onVisit,
}: {
    orders: OrderPaginated;
    onVisit: (patch: Record<string, unknown>) => void;
}) {
    if (orders.total === 0) {
        return null;
    }

    return (
        <div className="pager">
            <span>
                {orders.total} {orders.total === 1 ? 'order' : 'orders'}
            </span>
            <label>
                Rows
                <select
                    value={orders.per_page}
                    onChange={(e) =>
                        onVisit({
                            per_page: Number(e.target.value),
                            page: undefined,
                        })
                    }
                >
                    {[20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                            {size}
                        </option>
                    ))}
                </select>
            </label>
            {orders.last_page > 1 ? (
                <span className="pgs">
                    <button
                        type="button"
                        className="iconbtn"
                        aria-label="Previous page"
                        disabled={orders.current_page <= 1}
                        onClick={() =>
                            onVisit({ page: orders.current_page - 1 })
                        }
                    >
                        <NavIcon name="back" className="ic" />
                    </button>
                    {orders.current_page} / {orders.last_page}
                    <button
                        type="button"
                        className="iconbtn flip"
                        aria-label="Next page"
                        disabled={orders.current_page >= orders.last_page}
                        onClick={() =>
                            onVisit({ page: orders.current_page + 1 })
                        }
                    >
                        <NavIcon name="back" className="ic" />
                    </button>
                </span>
            ) : null}
        </div>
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
                <b>{tableName(order.table_number)}</b>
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
