import { Head } from '@inertiajs/react';
import React, { useState } from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { columns } from '../../components/orders/columns';
import { OrderForm } from '../../components/orders/OrderForm';
import {
    OrderTable,
    SelectedRowsActions,
} from '../../components/orders/OrderTable';
import { useOrdersTable } from '../../composables/orders/useOrdersTable';
import type {
    Order,
    OrderFilters,
    OrderOptions,
    OrderPaginated,
    OrderStats,
} from '../../types/orders/order';

interface Props extends OrderOptions {
    orders: OrderPaginated;
    stats: OrderStats;
    filters?: OrderFilters;
}

export default function AdminOrdersIndex({
    orders,
    stats,
    filters,
    orderStatuses,
    paymentStatuses,
    paymentMethods,
}: Props) {
    const [editingOrder, setEditingOrder] = useState<Order | null>(null);
    const {
        table,
        rows,
        setSearch,
        setPerPage,
        setOrderStatus,
        setPaymentStatus,
        goToPage,
        toggleSort,
    } = useOrdersTable({
        orders,
        filters,
        columns,
        onEdit: (row) => setEditingOrder(row.original),
    });

    return (
        <>
            <Head title="Orders" />
            <div className="space-y-6 pb-5">
                <div className="flex h-full w-full flex-col">
                    <OrderTable
                        table={table}
                        rows={rows}
                        filters={filters}
                        stats={stats}
                        paymentStatuses={paymentStatuses}
                        onToggleSort={toggleSort}
                        onSearch={setSearch}
                        onOrderStatusChange={setOrderStatus}
                        onPaymentStatusChange={setPaymentStatus}
                        defaultSearch={filters?.search}
                    >
                        {rows.length > 0 && (
                            <div className="px-4 pb-4 sm:px-5 sm:pt-4">
                                <PaginationSection
                                    meta={{
                                        current_page: orders.current_page,
                                        last_page: orders.last_page,
                                        per_page: orders.per_page,
                                        total: orders.total,
                                        from: orders.from,
                                        to: orders.to,
                                    }}
                                    onPageChange={goToPage}
                                    onPerPageChange={setPerPage}
                                />
                            </div>
                        )}

                        {rows.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-gray-600">No orders found</p>
                            </div>
                        )}
                    </OrderTable>
                    <SelectedRowsActions table={table} />
                </div>
            </div>

            <OrderForm
                order={editingOrder}
                onClose={() => setEditingOrder(null)}
                orderStatuses={orderStatuses}
                paymentStatuses={paymentStatuses}
                paymentMethods={paymentMethods}
            />
        </>
    );
}

AdminOrdersIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
