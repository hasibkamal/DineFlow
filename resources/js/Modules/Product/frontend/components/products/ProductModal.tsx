import { Link } from '@inertiajs/react';

import { useState } from 'react';
import { FiEye, FiMinus, FiPlus, FiShoppingBag } from 'react-icons/fi';
import MainModal from '@/Core/Frontend/components/MainModal';
import useProductAction from '@/Core/Frontend/composables/useProductAction';
import type { Product } from '@/Modules/Product/frontend/types/products/product';

// Types
interface ProductModalProps {
    product: Product;
    modalOpen: boolean;
    setModalOpen: (open: boolean) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({
    product,
    modalOpen,
    setModalOpen,
}) => {
    const [quantity, setQuantity] = useState(1);
    const { image, handleAddToCart } = useProductAction({ product });


    return (
        <>
            <MainModal
                modalOpen={modalOpen}
                bottomCloseBtn={false}
                handleCloseModal={() => setModalOpen(false)}
            >
                <div className="w-full min-w-0">
                    <div className="flex w-full min-w-0 flex-col lg:flex-row">
                        <Link
                            href={`/products/${product.slug}`}
                            className="w-full shrink-0 lg:w-2/5"
                        >
                            <div
                                onClick={() => setModalOpen(false)}
                                className="flex aspect-4/3 max-h-96 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/20"
                            >
                                <img
                                    src={image || '/placeholder.png'}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </Link>

                        <div className="w-full min-w-0 pt-6 lg:w-3/5 lg:pt-0 lg:pl-7 xl:pl-10">
                            <div className="-mt-1.5 mb-2 block pr-10 md:mb-2.5 lg:pr-0">
                                <Link
                                    href={`/products/${product.slug}`}
                                    className="block min-w-0"
                                >
                                    {/* `wrap-anywhere`, not the inherited `break-word`: this
                                        heading is what sets the summary column's min-content
                                        width, so one long word would otherwise hold the
                                        column open and push the gallery out of the panel. */}
                                    <h2
                                        onClick={() => setModalOpen(false)}
                                        className="cursor-pointer text-lg font-medium wrap-anywhere text-foreground hover:text-primary md:text-xl lg:text-xl"
                                    >
                                        {product.name}
                                    </h2>
                                </Link>
                            </div>
                            {product.name_ja && (
                                <p
                                    lang="ja"
                                    className="text-sm text-muted-foreground"
                                >
                                    {product.name_ja}
                                </p>
                            )}
                            <p className="mt-2 text-lg font-bold text-foreground tabular-nums">
                                ¥{product.price.toLocaleString('ja-JP')}
                            </p>
                            <div className="mt-4 flex items-center">
                                <div className="grid w-full gap-3 sm:grid-cols-3 lg:grid-cols-3">
                                    <div className="group flex flex-shrink-0 items-center justify-between overflow-hidden rounded-md border border-border">
                                        <button
                                            onClick={() =>
                                                setQuantity((q) =>
                                                    Math.max(1, q - 1),
                                                )
                                            }
                                            disabled={quantity === 1}
                                            className="flex h-full w-8 flex-shrink-0 cursor-pointer items-center justify-center border-e border-border px-4 py-2 text-foreground transition duration-300 ease-in-out hover:text-muted-foreground focus:outline-none md:w-12"
                                        >
                                            <span className="text-xl">
                                                <FiMinus />
                                            </span>
                                        </button>
                                        <p className="text-sm font-semibold">
                                            {quantity}
                                        </p>
                                        <button
                                            onClick={() =>
                                                setQuantity((q) => q + 1)
                                            }
                                            className="flex h-full w-8 flex-shrink-0 cursor-pointer items-center justify-center border-s border-border px-4 py-2 text-foreground transition duration-300 ease-in-out hover:text-muted-foreground focus:outline-none md:w-12"
                                        >
                                            <span className="text-xl">
                                                <FiPlus />
                                            </span>
                                        </button>
                                    </div>
                                    <button
                                        onClick={() =>
                                            handleAddToCart(quantity)
                                        }
                                        className="flex w-full cursor-pointer items-center justify-center rounded-md border-0 border-transparent bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground transition duration-300 ease-in-out hover:bg-primary/90 focus:outline-none focus-visible:outline-none"
                                    >
                                        <FiShoppingBag className="mr-2" />
                                        Add to cart
                                    </button>
                                    <Link
                                        href={`/products/${product.slug}`}
                                        className="relative flex h-auto w-full items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent hover:text-primary"
                                    >
                                        <FiEye className="mr-2" />
                                        View details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </MainModal>
        </>
    );
};

export default ProductModal;
