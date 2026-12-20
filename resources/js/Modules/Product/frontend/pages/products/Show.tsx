import { Head, usePage } from '@inertiajs/react';

import ProductDetails from '@/Modules/Product/frontend/components/products/ProductDetails';
import type { Product } from '@/Modules/Product/frontend/types/products/product';

interface ProductShowProps {
    product: Product;
    related: Product[];
    [key: string]: unknown;
}

export default function ProductShow() {
    const { props } = usePage<ProductShowProps>();
    const { product, related } = props;

    return (
        <>
            <Head title={product.name} />
            <ProductDetails product={product} relatedProducts={related} />
        </>
    );
}
