import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/products';

import { ProductForm } from '../../components/products/ProductForm';

export default function AdminProductsCreate() {
    return (
        <FormPage
            title="Add product"
            back={{ href: index.url(), label: 'Products' }}
        >
            <ProductForm />
        </FormPage>
    );
}

AdminProductsCreate.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
