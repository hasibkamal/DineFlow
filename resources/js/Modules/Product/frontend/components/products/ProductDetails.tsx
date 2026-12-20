import { Link, usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import { FiChevronRight, FiPlus } from 'react-icons/fi';

import useProductAction from '@/Core/Frontend/composables/useProductAction';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';
import ProductCard from '@/Modules/Product/frontend/components/products/ProductCard';
import type { Product } from '@/Modules/Product/frontend/types/products/product';

interface ProductDetailsProps {
    product: Product;
    relatedProducts?: Product[];
}

/** Storefront page for one menu item: photo, names, price and related items. */
const ProductDetails: React.FC<ProductDetailsProps> = ({
    product,
    relatedProducts,
}) => {
    const { image, handleAddToCart } = useProductAction({ product });

    // WhatsApp's click-to-chat link needs the number in international format, digits only.
    const whatsappNumber = (
        usePage<{
            configuration?: { configuration?: { phone?: string | null } };
        }>().props.configuration?.configuration?.phone ?? ''
    ).replace(/\D/g, '');

    const eyebrow = product.category?.name ?? '';

    const crumbs = [
        { label: 'Home', href: '/' },
        ...(product.category
            ? [
                  {
                      label: product.category.name,
                      href: buildCategoryProductsUrl({
                          categorySlug: product.category.slug,
                      }),
                  },
              ]
            : []),
        { label: product.name, href: '' },
    ];

    return (
        <>
            <div className="bg-white px-0 pb-8 lg:pb-12">
                <div className="container mx-auto max-w-screen-2xl px-3 sm:px-10">
                    {/* Breadcrumb */}
                    <nav className="hidden items-center py-4 md:flex lg:py-6">
                        <ol className="flex w-full min-w-0 flex-wrap items-center gap-1 overflow-hidden">
                            {crumbs.map((crumb, index) => (
                                <Fragment key={crumb.label}>
                                    {index > 0 && (
                                        <li className="text-muted-foreground">
                                            <FiChevronRight className="h-3 w-3" />
                                        </li>
                                    )}
                                    <li className="min-w-0 text-[11px] font-bold tracking-widest wrap-anywhere uppercase">
                                        {index === crumbs.length - 1 ? (
                                            <span className="text-foreground">
                                                {crumb.label}
                                            </span>
                                        ) : (
                                            <Link
                                                href={crumb.href}
                                                className="text-muted-foreground transition-colors hover:text-primary"
                                            >
                                                {crumb.label}
                                            </Link>
                                        )}
                                    </li>
                                </Fragment>
                            ))}
                        </ol>
                    </nav>

                    {/* Top: gallery + summary */}
                    <div className="relative pt-6 md:pt-0 lg:grid lg:grid-cols-2 lg:grid-rows-1 lg:gap-x-10">
                        {/* Gallery — fixed-height media panel on lg (independent of summary height); stacks naturally on smaller screens. Sticky offset clears the sticky site header. */}
                        <div className="lg:sticky lg:top-36 lg:col-span-1 lg:row-end-1 lg:self-start">
                            <div className="flex flex-col lg:flex-row lg:gap-3">
                                <div className="relative min-w-0 overflow-hidden rounded-2xl border border-border bg-muted/20 lg:flex-1">
                                    <img
                                        src={image || '/placeholder.png'}
                                        alt={product.name}
                                        className="xl:120 aspect-square w-full object-cover lg:aspect-auto lg:h-100 xl:h-120 2xl:h-128"
                                    />
                                    {/* Compare */}
                                    <button
                                        type="button"
                                        onClick={() => handleAddToCart(1)}
                                        className="group absolute bottom-3 left-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-primary bg-white py-1.5 pr-3 pl-1.5 text-xs font-medium text-primary shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-primary/25 active:translate-y-0 active:scale-[0.98]"
                                    >
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                                            <FiPlus className="h-3 w-3 transition-transform duration-300 group-hover:rotate-90" />
                                        </span>
                                        Add to Cart to compare
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="z-10 mx-auto mt-6 w-full min-w-0 self-start lg:col-span-1 lg:mx-0 lg:mt-0 lg:max-w-none">
                            {/* Eyebrow */}
                            {eyebrow && (
                                <p className="mb-2 flex min-w-0 items-center gap-2 text-[11px] font-bold tracking-widest wrap-anywhere text-primary uppercase">
                                    <span className="h-1.5 w-1.5 shrink-0 bg-primary" />
                                    {eyebrow}
                                </p>
                            )}

                            {/* Title */}
                            {/* `wrap-anywhere` so an unbroken word cannot set the
                                summary column's min-content width and shove the gallery
                                column off-screen on the two-column layout. */}
                            <h1 className="text-2xl leading-tight font-bold wrap-anywhere text-foreground md:text-3xl">
                                {product.name}
                            </h1>

                            {product.name_ja && (
                                <p
                                    lang="ja"
                                    className="mt-1 text-base text-muted-foreground"
                                >
                                    {product.name_ja}
                                </p>
                            )}

                            <p className="mt-3 text-xl font-bold text-foreground tabular-nums">
                                ¥{product.price.toLocaleString('ja-JP')}
                                <span className="ml-1 text-xs font-medium text-muted-foreground">
                                    tax included
                                </span>
                            </p>

                            {/* Actions */}
                            <div className="mt-5 grid grid-cols-1 gap-3">
                                <a
                                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                                        `Hi Team, I am interested in "${product.name}". Could you please assist?`,
                                    )}`}
                                    onClick={(e) => {
                                        // Append the live page URL at click time — window is unavailable during SSR.
                                        e.preventDefault();
                                        window.open(
                                            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                                                `Hi Team, I am interested in "${product.name}". Could you please assist?\n\n${window.location.href}`,
                                            )}`,
                                            '_blank',
                                            'noopener,noreferrer',
                                        );
                                    }}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-3xl bg-[#25D366] px-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1ebe5d] hover:shadow-lg hover:shadow-[#25D366]/40 active:translate-y-0 active:scale-[0.98]"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-115"
                                        fill="currentColor"
                                    >
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                    Buy on WhatsApp
                                    {/* Reflection sweep on hover */}
                                    <span className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Related products */}
            {(relatedProducts?.length ?? 0) >= 2 && (
                <div className="bg-white py-10 lg:pt-12 lg:pb-16">
                    <div className="container mx-auto max-w-screen-2xl px-3 sm:px-10">
                        <h3 className="mb-6 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                            Related Products
                        </h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                            {(relatedProducts ?? [])
                                .slice(1, 13)
                                .map((relProduct) => (
                                    <ProductCard
                                        key={relProduct.id}
                                        product={relProduct}
                                    />
                                ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ProductDetails;
