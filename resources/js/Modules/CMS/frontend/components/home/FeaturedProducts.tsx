import { Link } from '@inertiajs/react';
import type { HomeProduct } from '@/Modules/CMS/frontend/types/home/home';

interface FeaturedProductsProps {
    products?: HomeProduct[];
}

const FeaturedProducts = ({ products = [] }: FeaturedProductsProps) => {
    if (products.length === 0) {
        return null;
    }

    return (
        <div className="mx-auto max-w-screen-2xl px-3 py-5 sm:px-10">
            <div className="rounded-xl bg-white p-5">
                <h2 className="mb-5 text-base font-semibold text-gray-900 md:text-lg">
                    Featured Products
                </h2>
                <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                    {products.map((product) => (
                        <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            title={product.title}
                            className="group flex min-w-0 flex-col items-center text-center"
                        >
                            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gray-50 sm:h-38 sm:w-38">
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                                    onError={(e) => {
                                        (
                                            e.currentTarget as HTMLImageElement
                                        ).src = '/placeholder.png';
                                    }}
                                />
                            </div>
                            {/* `w-full` + `wrap-anywhere` keep the caption inside its grid
                                track: centred flex items are content-sized, so an unbroken
                                part number would otherwise widen the tile over its neighbours. */}
                            <p className="mt-2 line-clamp-2 w-full text-[12.5px] leading-snug wrap-anywhere text-gray-700 transition-colors group-hover:text-primary md:text-sm">
                                {product.title}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FeaturedProducts;
