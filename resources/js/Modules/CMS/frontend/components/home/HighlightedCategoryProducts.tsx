import { Link } from '@inertiajs/react';
import { MoveRight } from 'lucide-react';
import type { Category } from '@/Core/Frontend/types';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';
import type { HomeProduct } from '@/Modules/CMS/frontend/types/home/home';

type CategoryWithProducts = Category & { products?: HomeProduct[] };

interface HighlightedCategoryProductsProps {
    categories?: CategoryWithProducts[];
}

const HighlightedCategoryProducts = ({
    categories = [],
}: HighlightedCategoryProductsProps) => {
    const items = categories.slice(0, 4);

    return (
        <div className="mx-auto max-w-screen-2xl px-3 py-16 sm:px-12">
            <h2 className="mb-5 text-center text-lg font-normal text-gray-700 sm:text-2xl">
                Most popular categories with featured products
            </h2>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                {items.map((category) => {
                    const products = (category.products ?? []).slice(0, 3);
                    const features = products.map((product) => product.title);

                    return (
                        <div
                            key={category.id}
                            className="flex flex-col overflow-hidden rounded-2xl bg-white"
                        >
                            {/* ── Top banner ── */}
                            <Link
                                href={buildCategoryProductsUrl({
                                    categorySlug: category.slug,
                                })}
                                className="group relative block aspect-square shrink-0 overflow-hidden xl:aspect-5/6"
                            >
                                <img
                                    src={category.image ?? '/placeholder.png'}
                                    alt=""
                                    className="absolute inset-0 h-full w-full object-cover object-bottom transition-transform duration-300 group-hover:scale-105"
                                    onError={(e) => {
                                        (
                                            e.currentTarget as HTMLImageElement
                                        ).src = '/placeholder.png';
                                    }}
                                />
                                <div className="relative z-10 flex h-full flex-col justify-between px-7 pt-6 pb-5">
                                    <div>
                                        <h3 className="mb-4 text-[15px] leading-snug font-bold wrap-anywhere text-gray-900 md:mb-6 md:text-lg">
                                            {category.name}
                                        </h3>
                                        <ul className="space-y-0.5">
                                            {features.map((feat) => (
                                                <li
                                                    key={feat}
                                                    className="text-[12px] leading-snug text-gray-600 md:text-sm"
                                                >
                                                    {feat}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <span className="mt-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-900 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100">
                                        <MoveRight className="h-5 w-5" />
                                    </span>
                                </div>
                            </Link>

                            {/* ── Bottom products row ── */}
                            <div className="flex flex-1 divide-x divide-gray-100">
                                {products.map((product) => (
                                    <Link
                                        key={product.id}
                                        href={`/products/${product.slug}`}
                                        className="group flex min-w-0 flex-1 flex-col items-center justify-start gap-2 px-1 py-8 transition-colors hover:bg-gray-50 sm:px-3"
                                    >
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100">
                                            <img
                                                src={
                                                    product.image ??
                                                    '/placeholder.png'
                                                }
                                                alt={product.title}
                                                className="h-10 w-10 object-contain transition-transform duration-200 group-hover:scale-110"
                                                onError={(e) => {
                                                    (
                                                        e.currentTarget as HTMLImageElement
                                                    ).src = '/placeholder.png';
                                                }}
                                            />
                                        </div>
                                        <p className="line-clamp-2 w-full text-center text-[11px] leading-snug wrap-anywhere text-gray-600 transition-colors group-hover:text-primary">
                                            {product.title}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default HighlightedCategoryProducts;
