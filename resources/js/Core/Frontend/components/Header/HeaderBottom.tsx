import { Link, usePage } from '@inertiajs/react';

//internal import
import { ChevronDownIcon, Headphones, Info, ShieldCheck } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import type { Category } from '@/Core/Frontend/types';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';

interface CategoryMenuItem {
    id: number;
    name: string;
    slug: string;
    image: string | null;
    children: CategoryMenuItem[];
}

const SIDEBAR_LIMIT = 15;

interface CategoryMenuProps {
    categories?: Category[];
    categoryError?: string | null;
}

function CategoryMenu({ categories = [], categoryError }: CategoryMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const openMenu = useCallback(() => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }

        setIsOpen(true);
    }, []);

    const closeMenu = useCallback(() => {
        closeTimer.current = setTimeout(() => setIsOpen(false), 120);
    }, []);

    const cancelClose = useCallback(() => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }
    }, []);

    const sidebarCats = categories.slice(0, SIDEBAR_LIMIT);
    const hasMore = categories.length > SIDEBAR_LIMIT;

    const catName = (cat: Category) =>
        String(cat.name ?? '') || (cat.name as string);

    return (
        <div
            className="relative"
            onMouseEnter={openMenu}
            onMouseLeave={closeMenu}
        >
            {/* Trigger */}
            <button className="inline-flex cursor-pointer items-center gap-1.5 py-2 text-xs font-semibold text-foreground transition-colors hover:text-primary focus:outline-none xl:text-sm">
                <span>Popular Categories</span>
                <ChevronDownIcon
                    className={`ml-0.5 h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Dropdown — plain category list */}
            {isOpen && (
                <div
                    className="absolute top-full left-0 z-50 w-60 rounded-sm border border-gray-200 bg-white py-1 shadow-xl"
                    onMouseEnter={cancelClose}
                    onMouseLeave={closeMenu}
                >
                    {categoryError ? (
                        <p className="px-4 py-3 text-sm text-red-500">
                            {categoryError}
                        </p>
                    ) : (
                        <>
                            {sidebarCats.map((cat) => (
                                <Link
                                    key={cat.id}
                                    href={buildCategoryProductsUrl({
                                        categorySlug: cat.slug,
                                    })}
                                    className="block truncate px-4 py-2 text-[13px] text-gray-700 transition-colors hover:bg-gray-50 hover:text-primary"
                                >
                                    {catName(cat)}
                                </Link>
                            ))}
                            {hasMore && (
                                <Link
                                    href="/products"
                                    className="mt-1 block border-t border-gray-100 px-4 py-2 pt-2 text-[13px] text-primary hover:underline"
                                >
                                    More Categories &gt;
                                </Link>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

const HeaderBottom = () => {
    const { categoryMenu = [] } = usePage<{
        categoryMenu?: CategoryMenuItem[];
    }>().props;

    const categories: Category[] = categoryMenu.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        image: category.image ?? undefined,
        children: category.children.map((child) => ({
            id: child.id,
            name: child.name,
            slug: child.slug,
            image: child.image ?? undefined,
        })),
    }));

    return (
        <div
            suppressHydrationWarning
            className="hidden bg-white text-foreground shadow-sm lg:flex xl:flex"
        >
            <div className="mx-auto flex h-12 w-full max-w-screen-2xl items-center justify-between px-3 sm:px-8">
                {/* Left nav links */}
                <nav className="flex items-center gap-6">
                    {categories.length > 0 && (
                        <CategoryMenu categories={categories} />
                    )}
                </nav>

                {/* Right nav links. Headphones/ShieldCheck are bottom-heavy and overhang the
                    label's baseline when box-centered, so they read as sitting low;
                    -translate-y-px rests their bottoms on the baseline. Info takes the same
                    shift so all three icons sit on one line. */}
                <nav className="flex items-center gap-6">
                    <Link
                        href="/about"
                        className="inline-flex items-center gap-1.5 py-2 text-xs font-semibold text-foreground transition-colors hover:text-primary xl:text-sm"
                    >
                        <Info className="h-4 w-4 shrink-0 -translate-y-px" />
                        <span>About Us</span>
                    </Link>

                    <Link
                        href="/help"
                        className="inline-flex items-center gap-1.5 py-2 text-xs font-semibold text-foreground transition-colors hover:text-primary xl:text-sm"
                    >
                        <Headphones className="h-4 w-4 shrink-0 -translate-y-px" />
                        <span>Help</span>
                    </Link>

                    <Link
                        href="/privacy-policy"
                        className="inline-flex items-center gap-1.5 py-2 text-xs font-semibold text-foreground transition-colors hover:text-primary xl:text-sm"
                    >
                        <ShieldCheck className="h-4 w-4 shrink-0 -translate-y-px" />
                        <span>Privacy Policy</span>
                    </Link>
                </nav>
            </div>
        </div>
    );
};

export default HeaderBottom;
