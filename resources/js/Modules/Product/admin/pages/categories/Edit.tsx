import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/product-categories';

import { CategoryForm } from '../../components/categories/CategoryForm';
import type { ProductCategory } from '../../types/categories/category';

export default function AdminCategoriesEdit({
    category,
}: {
    category: ProductCategory;
}) {
    return (
        <FormPage
            title="Edit category"
            back={{ href: index.url(), label: 'Categories' }}
        >
            <CategoryForm category={category} />
        </FormPage>
    );
}

AdminCategoriesEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
