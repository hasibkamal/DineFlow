import { Link, usePage } from '@inertiajs/react';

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

    // WhatsApp's click-to-chat link needs the number in international format, digits only.
    const whatsappNumber = (
        usePage<{
            configuration?: { configuration?: { phone?: string | null } };
        }>().props.configuration?.configuration?.phone ?? ''
    ).replace(/\D/g, '');

    const chatMessage = `Hi Team, I am interested in "${product.name}". Could you please assist?`;
    const productPageUrl =
        typeof window !== 'undefined'
            ? `${window.location.origin}/products/${product.slug}`
            : `/products/${product.slug}`;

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
                            <a
                                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(chatMessage)}`}
                                onClick={(e) => {
                                    // Append the live product URL at click time — window is unavailable during SSR.
                                    e.preventDefault();
                                    window.open(
                                        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`${chatMessage}\n\n${productPageUrl}`)}`,
                                        '_blank',
                                        'noopener,noreferrer',
                                    );
                                }}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-[#25D366] transition-colors hover:text-[#1ebe5d]"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4 shrink-0 fill-current"
                                >
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                                Buy on Chat
                            </a>
                        </div>
                    </div>
                </div>
            </MainModal>
        </>
    );
};

export default ProductModal;
