import { Link } from '@inertiajs/react';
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
