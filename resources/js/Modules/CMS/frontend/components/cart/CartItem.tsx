import { Link } from '@inertiajs/react';

import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';

// Internal imports
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import useAddToCart from '@/Core/Frontend/composables/useAddToCart';
import { useCartStore } from '@/Core/Frontend/stores/useCartStore';

interface CartItemData {
    id: string;
    product_id?: string | number;
    slug?: string;
    title: string;
    image?: string | string[];
    quantity: number;
}

interface CartItemProps {
    item: CartItemData;
}

const CartItem = ({ item }: CartItemProps) => {
    const { updateItemQuantity, removeItem } = useCartStore();
    const { handleIncreaseQuantity } = useAddToCart();

    return (
        <div className="group relative flex h-auto w-full items-center justify-start gap-4 rounded-xl p-3 transition-colors hover:bg-muted/50">
            <div className="relative flex shrink-0 cursor-pointer">
                <Link href={`/products/${item.slug}`}>
                    <ImageWithFallback
                        img
                        width={40}
                        height={40}
                        src={
                            Array.isArray(item.image)
                                ? item.image[0]
                                : (item.image as string | undefined)
                        }
                        alt={item.title}
                        className="size-14 flex-none rounded-xl bg-muted object-cover ring-1 ring-border/60 transition group-hover:ring-primary/40 sm:size-20"
                    />
                </Link>
            </div>
            <div className="flex w-full flex-col gap-0 overflow-hidden md:gap-1.5">
                <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                        <Link
                            href={`/products/${item.slug}`}
                            className="line-clamp-1 block truncate text-xs font-semibold text-foreground transition-colors hover:text-primary sm:text-sm"
                        >
                            {item.title}
                        </Link>
                    </div>
                    <button
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove item"
                        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-base text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                        <FiTrash2 />
                    </button>
                </div>
                <div className="flex items-center">
                    <div className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5 text-sm text-foreground sm:text-base">
                        <button
                            onClick={() =>
                                updateItemQuantity(item.id, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="grid size-6 cursor-pointer place-items-center rounded-md text-foreground transition-colors hover:bg-card hover:text-primary sm:size-7"
                        >
                            <FiMinus />
                        </button>
                        <p className="w-6 text-center text-xs font-semibold text-foreground tabular-nums sm:w-8 sm:text-sm">
                            {item.quantity}
                        </p>
                        <button
                            onClick={() =>
                                handleIncreaseQuantity(
                                    item as Parameters<
                                        typeof handleIncreaseQuantity
                                    >[0],
                                )
                            }
                            aria-label="Increase quantity"
                            className="grid size-6 cursor-pointer place-items-center rounded-md text-foreground transition-colors hover:bg-card hover:text-primary sm:size-7"
                        >
                            <FiPlus />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartItem;
