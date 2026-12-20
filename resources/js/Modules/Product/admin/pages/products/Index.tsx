import { Head } from '@inertiajs/react';
import type React from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { ProductGrid } from '../../components/products/ProductGrid';
import { useProductMenu } from '../../composables/products/useProductMenu';
import type {
    ProductCategory,
    ProductFilters,
    ProductPaginated,
} from '../../types/products/product';

interface Props {
    products: ProductPaginated;
    filters?: ProductFilters;
    categories: ProductCategory[];
    /** Product count per category id, archived products left out. */
    categoryCounts: Record<string, number>;
}

export default function AdminProductsIndex({
    products,
    filters = {},
    categories,
    categoryCounts,
}: Props) {
    const menu = useProductMenu(filters);

    return (
        <>
            <Head title="Products" />
            <div className="transition-content mt-4 space-y-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <ProductGrid
                    products={products.data}
                    categories={categories}
                    categoryCounts={categoryCounts}
                    filters={filters}
                    menu={menu}
                />

                {products.last_page > 1 && (
                    <PaginationSection
                        meta={{
                            current_page: products.current_page,
                            last_page: products.last_page,
                            per_page: products.per_page,
                            total: products.total,
                            from: products.from,
                            to: products.to,
                        }}
                        onPageChange={menu.goToPage}
                        onPerPageChange={menu.setPerPage}
                    />
                )}
            </div>
        </>
    );
}

AdminProductsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
