import { Head } from '@inertiajs/react';
import type React from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';

import { CategoryList } from '../../components/categories/CategoryList';
import type { ProductCategoryPaginated } from '../../types/categories/category';

interface Props {
    /** Every category in menu order, with its product count. */
    categories: ProductCategoryPaginated;
}

export default function AdminCategoriesIndex({ categories }: Props) {
    return (
        <>
            <Head title="Categories" />
            <div className="transition-content mt-4 space-y-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <CategoryList categories={categories.data} />
            </div>
        </>
    );
}

AdminCategoriesIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
