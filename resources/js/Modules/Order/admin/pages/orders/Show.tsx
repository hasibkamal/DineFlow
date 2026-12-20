import { Head } from '@inertiajs/react';
import type React from 'react';
import { useMemo } from 'react';

import { BackLink } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { OrderDesk, useOrderDesk } from '../../components/orders/OrderDesk';
import { orderNo, tableName } from '../../composables/orders/desk';
import type {
    Order,
    OrderOptions,
    OrderStatus,
} from '../../types/orders/order';

interface AdminOrdersShowProps extends OrderOptions {
    order: Order;
}

/** The order list each status belongs to, for the back link. */
const LIST: Record<OrderStatus, { label: string; status: OrderStatus }> = {
    pending: { label: 'Pending orders', status: 'pending' },
    prepare: { label: 'Pending orders', status: 'pending' },
    'cancel-request': { label: 'Cancel requests', status: 'cancel-request' },
    completed: { label: 'Completed orders', status: 'completed' },
    canceled: { label: 'Cancelled orders', status: 'canceled' },
};

/** One order on its own page: the details panel with every desk action. */
export default function AdminOrdersShow({
    order,
    cancelReasons,
}: AdminOrdersShowProps) {
    const list = LIST[order.order_status];
    const orders = useMemo(() => [order], [order]);
    const desk = useOrderDesk(orders, order);

    return (
        <>
            <Head
                title={`${tableName(order.table_number)}, ${orderNo(order)}`}
            />
            <div className="transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <BackLink
                    href={`/admin/orders?order_status=${list.status}`}
                    label={list.label}
                />
                <OrderDesk desk={desk} reasons={cancelReasons} page />
            </div>
        </>
    );
}

AdminOrdersShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
