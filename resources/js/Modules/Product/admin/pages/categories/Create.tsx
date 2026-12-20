import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/product-categories';

import { CategoryForm } from '../../components/categories/CategoryForm';

export default function AdminCategoriesCreate() {
    return (
        <FormPage
            title="Add category"
            back={{ href: index.url(), label: 'Categories' }}
        >
            <CategoryForm />
        </FormPage>
    );
}

AdminCategoriesCreate.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
