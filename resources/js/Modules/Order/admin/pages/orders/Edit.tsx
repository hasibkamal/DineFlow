import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { show } from '@/routes/admin/orders';

import { OrderFields } from '../../components/orders/OrderForm';
import type { Order, OrderOptions } from '../../types/orders/order';

export default function AdminOrdersEdit({
    order,
    ...options
}: OrderOptions & { order: Order }) {
    return (
        <FormPage
            title={`Edit order ${order.tracking_number ?? ''}`.trim()}
            back={{ href: show.url(order.id), label: 'Order' }}
        >
            <OrderFields order={order} {...options} />
        </FormPage>
    );
}

AdminOrdersEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
