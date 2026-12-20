import useAddToCart from '@/Core/Frontend/composables/useAddToCart';
import type { Product } from '@/Modules/Product/frontend/types/products/product';

interface UseProductActionOptions {
    product: Product;
}

interface UseProductActionReturn {
    /** The product's single image URL, or an empty string when it has none. */
    image: string;
    handleAddToCart: (quantity?: number) => void;
}

export default function useProductAction({
    product,
}: UseProductActionOptions): UseProductActionReturn {
    const { handleAddItem } = useAddToCart();
    const image = product.image_url ?? '';

    const handleAddToCart = (quantity = 1): void => {
        handleAddItem(
            {
                id: String(product.id),
                product_id: product.id,
                title: product.name,
                slug: product.slug,
                image,
            },
            quantity,
        );
    };

    return {
        image,
        handleAddToCart,
    };
}
