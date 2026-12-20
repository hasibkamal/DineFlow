import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/products';

import { ProductForm } from '../../components/products/ProductForm';
import type { Product } from '../../types/products/product';

export default function AdminProductsEdit({ product }: { product: Product }) {
    return (
        <FormPage
            title="Edit product"
            back={{
                href: index.url({ query: { category: product.category_id } }),
                label: 'Products',
            }}
        >
            <ProductForm product={product} />
        </FormPage>
    );
}

AdminProductsEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
