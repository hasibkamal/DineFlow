import { Head } from '@inertiajs/react';
import type React from 'react';
import { useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import transactionsRoutes from '@/routes/admin/transactions';

import {
    DeskTable,
    EmptyGrid,
    listQuery,
    Pager,
    PeriodFilter,
    SearchBox,
    useListVisit,
} from '../../components/orders/DeskGrid';
import type { DeskColumn, ListPage } from '../../components/orders/DeskGrid';
import { OrderDesk, useOrderDesk } from '../../components/orders/OrderDesk';
import { UberSalesDialog } from '../../components/orders/UberSalesDialog';
import {
    clock,
    fDay,
    isUber,
    METHODS,
    orderNo,
    payOf,
    total,
    yen,
} from '../../composables/orders/desk';
import type {
    Option,
    TransactionFilters,
    TransactionTotals,
} from '../../types/orders/order';

interface Props {
    transactions: ListPage;
    totals: TransactionTotals;
    filters: TransactionFilters;
    cancelReasons: Option[];
    canAddUberSales: boolean;
}

/** An amount, or a dash for none. */
const money = (amount: number) =>
    amount ? yen(amount) : <span className="nil">–</span>;

const COLUMNS: DeskColumn[] = [
    {
        key: 'no',
        label: 'Order ID',
        sort: 'tracking_number',
        main: true,
        cell: (order) => <b>{orderNo(order)}</b>,
    },
    {
        key: 'paid_at',
        label: 'Date',
        sort: 'paid_at',
        cell: (order) => (
            <>
                {fDay(order.paid_at ?? order.order_date)}{' '}
                <small>{clock(order.paid_at ?? order.order_date)}</small>
            </>
        ),
    },
    {
        key: 'channel',
        label: 'Category',
        sort: 'order_type',
        cell: (order) => (isUber(order) ? 'Uber' : 'Restaurant'),
    },
    ...METHODS.map(
        ([key, label]): DeskColumn => ({
            key,
            label,
            sort: `${key}_amount`,
            num: true,
            cell: (order) => money(payOf(order)?.[key] ?? 0),
        }),
    ),
    {
        key: 'amount',
        label: 'Total',
        sort: 'total_amount',
        num: true,
        cell: (order) => <b>{yen(total(order))}</b>,
    },
];

/** Every completed order with its payment split, restaurant and Uber. */
export default function AdminTransactionsIndex({
    transactions,
    totals,
    filters,
    cancelReasons,
    canAddUberSales,
}: Props) {
    const desk = useOrderDesk(transactions.data);
    const [adding, setAdding] = useState(false);
    const visit = useListVisit(transactionsRoutes.index.url(), {
        ...listQuery(filters, transactions.per_page),
        channel: filters.channel ?? undefined,
    });

    return (
        <>
            <Head title="Transactions" />
            <div className="od transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <div className="fl">
                    <PeriodFilter filters={filters} onVisit={visit} />
                    <select
                        aria-label="Category"
                        value={filters.channel ?? ''}
                        onChange={(e) =>
                            visit({
                                channel: e.target.value || undefined,
                                page: undefined,
                            })
                        }
                    >
                        <option value="">Restaurant and Uber</option>
                        <option value="restaurant">Restaurant</option>
                        <option value="uber">Uber</option>
                    </select>
                    {canAddUberSales ? (
                        <button
                            type="button"
                            className="btn main push"
                            onClick={() => setAdding(true)}
                        >
                            <NavIcon name="plus" className="ic" />
                            Add Uber sales
                        </button>
                    ) : null}
                </div>

                <dl className="card tot">
                    <div className="t">
                        <dt>Total</dt>
                        <dd>{yen(totals.total)}</dd>
                    </div>
                    {METHODS.map(([key, label]) => (
                        <div key={key}>
                            <dt>{label}</dt>
                            <dd>{yen(totals[key])}</dd>
                        </div>
                    ))}
                </dl>

                <div className="gridbox v-tx">
                    <SearchBox
                        initial={filters.search}
                        placeholder="Order ID"
                        onSearch={(search) =>
                            visit({ search, page: undefined })
                        }
                    />
                    {transactions.data.length === 0 ? (
                        <EmptyGrid
                            title={
                                filters.search
                                    ? 'No transactions found'
                                    : 'No transactions in this period'
                            }
                            text={
                                filters.search
                                    ? 'Try another order ID.'
                                    : 'Try another period or category.'
                            }
                        />
                    ) : (
                        <DeskTable
                            rows={transactions.data}
                            columns={COLUMNS}
                            filters={filters}
                            onVisit={visit}
                            onOpen={desk.actions.open}
                        />
                    )}
                    <Pager
                        page={transactions}
                        onVisit={visit}
                        unit={['transaction', 'transactions']}
                    />
                </div>
            </div>

            <OrderDesk desk={desk} reasons={cancelReasons} />
            <UberSalesDialog open={adding} onClose={() => setAdding(false)} />
        </>
    );
}

AdminTransactionsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
