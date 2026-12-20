import { usePage } from '@inertiajs/react';

import type { ProductCategory } from '../../types/products/product';

interface ProductFormPageProps {
    [key: string]: unknown;
    categories?: ProductCategory[];
}

/** The category options the create and edit pages send for the product form. */
export function useProductForm() {
    const { categories = [] } = usePage<ProductFormPageProps>().props;

    return { categories };
}
