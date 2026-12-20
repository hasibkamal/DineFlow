import { router, usePage } from '@inertiajs/react';

import { useCartStore } from '@/Core/Frontend/stores/useCartStore';
import { notifySuccess } from '@/Core/Frontend/utils/toast';
import { login } from '@/routes';

interface CartProduct {
    id: string;
    title?: string | Record<string, string>;
    [key: string]: unknown;
}

interface UseAddToCartReturn {
    /** Returns false when the visitor was sent to sign in instead. */
    handleAddItem: (product: CartProduct, quantity?: number) => boolean;
    handleIncreaseQuantity: (
        product: CartProduct & { quantity?: number },
    ) => void;
}

const useAddToCart = (): UseAddToCartReturn => {
    const { addItem, updateItemQuantity } = useCartStore();
    const { auth } = usePage().props;

    /**
     * The cart is for signed-in buyers only. A guest is sent to sign in carrying
     * where they were, so that finishing login *or* registration returns them to
     * the product they were looking at: FortifyServiceProvider's
     * captureIntendedRedirect() stores `redirectUrl` as Laravel's `url.intended`,
     * which both LoginResponse and Fortify's RegisterResponse already honour.
     */
    const ensureSignedIn = (): boolean => {
        if (auth.user) {
            return true;
        }

        router.visit(
            login.url({
                query: {
                    redirectUrl:
                        window.location.pathname + window.location.search,
                },
            }),
        );

        return false;
    };

    const handleAddItem = (product: CartProduct, quantity = 1): boolean => {
        if (!ensureSignedIn()) {
            return false;
        }

        addItem(product, quantity);

        notifySuccess(`${String(product.title ?? '')} added to cart!`);

        return true;
    };

    const handleIncreaseQuantity = (
        product: CartProduct & { quantity?: number },
    ): void => {
        if (!ensureSignedIn()) {
            return;
        }

        updateItemQuantity(product.id, (product.quantity ?? 0) + 1);
    };

    return {
        handleAddItem,
        handleIncreaseQuantity,
    };
};

export default useAddToCart;
