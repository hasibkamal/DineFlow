import { SignalIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { HomeProduct } from '@/Modules/CMS/frontend/types/home/home';

const getVisibleCount = () => {
    if (typeof window === 'undefined') {
        return 5;
    }

    if (window.innerWidth >= 1536) {
        return 6;
    }

    if (window.innerWidth >= 1280) {
        return 5;
    }

    if (window.innerWidth >= 1024) {
        return 4;
    }

    return 3;
};

interface YouMayLikeProps {
    products?: HomeProduct[];
}

const YouMayLike = ({ products = [] }: YouMayLikeProps) => {
    // Seed with the same SSR-safe value the server renders (window is
    // undefined there); the real viewport-based value is applied after
    // mount below, avoiding a hydration mismatch on the item count.
    const [visibleCount, setVisibleCount] = useState(5);

    useEffect(() => {
        const onResize = () => setVisibleCount(getVisibleCount());
        // Correct the SSR-safe default to the real viewport now that we're
        // mounted on the client — this runs after hydration, so it's a
        // normal post-mount update rather than a hydration mismatch.
        onResize();
        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, []);

    return (
        <div className="flex h-full flex-col p-5">
            <h3 className="mb-3 text-[14px] leading-tight font-bold text-gray-900">
                You May Like
            </h3>

            <ul className="flex flex-1 flex-col gap-3">
                {products.slice(0, visibleCount).map((product) => (
                    <li key={product.id}>
                        <Link
                            href={`/products/${product.slug}`}
                            className="group flex items-center gap-3"
                        >
                            <div className="h-15 w-15 shrink-0 overflow-hidden rounded-sm bg-gray-100">
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                    onError={(e) => {
                                        (
                                            e.currentTarget as HTMLImageElement
                                        ).src = '/placeholder.png';
                                    }}
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="line-clamp-2 block text-[12.5px] leading-snug font-medium wrap-anywhere text-[#1a4fb3] group-hover:underline">
                                    {product.title}
                                </span>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="mt-4 border-t border-gray-100 pt-3">
                <p className="mb-2 text-[11.5px] text-gray-400">
                    No desirable products?
                </p>
                <Link
                    href="/rfqs/create"
                    className="flex w-full items-center justify-center gap-1 rounded-3xl border border-primary px-2 py-1.75 text-[11px] font-medium whitespace-nowrap text-primary transition-colors hover:bg-primary/5"
                >
                    <SignalIcon className="h-4 w-4 shrink-0" />
                    Post Your Request Now
                </Link>
            </div>
        </div>
    );
};

export default YouMayLike;
