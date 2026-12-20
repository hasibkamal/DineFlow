import { Link } from '@inertiajs/react';

import { useEffect, useRef, useState } from 'react';
import { IoAdd, IoBagAdd, IoExpand, IoRemove } from 'react-icons/io5';

import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import useAddToCart from '@/Core/Frontend/composables/useAddToCart';
import { useCartStore } from '@/Core/Frontend/stores/useCartStore';
import ProductModal from '@/Modules/Product/frontend/components/products/ProductModal';
import type { Product } from '@/Modules/Product/frontend/types/products/product';

interface ProductCardProps {
    product: Product;
}

/** How long the quantity stepper stays open, after the last interaction, before collapsing back to the cart icon. */
const STEPPER_COLLAPSE_MS = 2500;

const ProductCard = ({ product }: ProductCardProps) => {
    const [modalOpen, setModalOpen] = useState(false);
    const [showStepper, setShowStepper] = useState(false);
    const cartControlRef = useRef<HTMLDivElement>(null);
    const { items, updateItemQuantity, inCart } = useCartStore();
    const { handleAddItem } = useAddToCart();

    const cartId = String(product.id);
    const productUrl = `/products/${product.slug}`;
    const image = product.image_url ?? undefined;
    const cartItem = items.find((item) => item.id === cartId);

    const onAddToCart = () => {
        const added = handleAddItem({
            id: cartId,
            title: product.name,
            slug: product.slug,
            image,
        });

        // A guest is on their way to the sign-in page — don't flash the stepper.
        if (added) {
            setShowStepper(true);
        }
    };

    // Auto-collapse the stepper back to the cart icon after a pause, or as soon as the user clicks outside it.
    useEffect(() => {
        if (!showStepper) {
            return;
        }

        const collapse = () => setShowStepper(false);
        const timeoutId = window.setTimeout(collapse, STEPPER_COLLAPSE_MS);
        const handleOutsideClick = (event: MouseEvent) => {
            if (!cartControlRef.current?.contains(event.target as Node)) {
                collapse();
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => {
            window.clearTimeout(timeoutId);
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [showStepper, cartItem?.quantity]);

    return (
        <>
            {modalOpen && (
                <ProductModal
                    product={product}
                    modalOpen={modalOpen}
                    setModalOpen={setModalOpen}
                />
            )}

            <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5">
                {/* Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border/60 bg-muted">
                    <Link href={productUrl} className="block h-full w-full">
                        <ImageWithFallback alt={product.name} src={image} />
                    </Link>

                    {/* Quick view */}
                    <div className="absolute inset-x-1 bottom-3 flex justify-center opacity-100 transition-all group-hover:visible group-hover:opacity-100 lg:invisible lg:bottom-0 lg:opacity-0 lg:group-hover:bottom-3">
                        <button
                            type="button"
                            aria-label="Quick view"
                            onClick={() => setModalOpen(!modalOpen)}
                            className="relative inline-flex h-auto cursor-pointer items-center justify-center rounded-full bg-background px-4 py-2 text-xs text-muted-foreground shadow-lg transition-colors hover:bg-muted hover:text-primary focus:ring-1 focus:ring-primary focus:ring-offset-1 focus:outline-none"
                        >
                            <IoExpand />
                            <span className="ms-1 hidden lg:block xl:block">
                                Quick View
                            </span>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex min-w-0 flex-1 flex-col gap-1 p-3">
                    {/* `line-clamp-2` caps the height but not the width: without
                        `wrap-anywhere` a single long word is one unbreakable line
                        that widens the card past its grid track. */}
                    <Link
                        href={productUrl}
                        title={product.name}
                        className="line-clamp-2 text-sm leading-snug font-semibold wrap-anywhere text-foreground transition-colors hover:text-primary"
                    >
                        {product.name}
                    </Link>

                    {/* Cart */}
                    <div className="mt-auto flex items-center justify-end gap-2 pt-2">
                        <div ref={cartControlRef} className="shrink-0">
                            {inCart(cartId) && showStepper ? (
                                <div className="flex items-center gap-1 rounded-full bg-primary p-1 text-primary-foreground shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            updateItemQuantity(
                                                cartId,
                                                (cartItem?.quantity ?? 1) - 1,
                                            )
                                        }
                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10"
                                        aria-label="Decrease quantity"
                                    >
                                        <IoRemove className="text-base" />
                                    </button>
                                    <span className="min-w-[1.25rem] text-center text-sm font-semibold">
                                        {cartItem?.quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            updateItemQuantity(
                                                cartId,
                                                (cartItem?.quantity ?? 0) + 1,
                                            )
                                        }
                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10"
                                        aria-label="Increase quantity"
                                    >
                                        <IoAdd className="text-base" />
                                    </button>
                                </div>
                            ) : inCart(cartId) ? (
                                <button
                                    type="button"
                                    onClick={() => setShowStepper(true)}
                                    className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
                                    aria-label={`${product.name} is in cart — tap to change quantity`}
                                >
                                    <IoBagAdd className="text-lg" />
                                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-background px-1 text-[10px] font-bold text-primary ring-1 ring-primary">
                                        {cartItem?.quantity}
                                    </span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={onAddToCart}
                                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
                                    aria-label={`Add ${product.name} to cart`}
                                >
                                    <IoBagAdd className="text-lg" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductCard;
