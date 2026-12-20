import { MagnifyingGlassIcon } from '@heroicons/react/20/solid';
import {
    SignalIcon,
    CameraIcon,
    ShoppingCartIcon,
} from '@heroicons/react/24/outline';
import { Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { FiMail, FiAlignLeft, FiUser } from 'react-icons/fi';

import HeaderBottom from '@/Core/Frontend/components/Header/HeaderBottom';
import ProfileDropDown from '@/Core/Frontend/components/Header/ProfileDropDown';
import SearchInput from '@/Core/Frontend/components/Header/SearchInput';
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import PagesDrawer from '@/Core/Frontend/components/PagesDrawer';
import { getShowingCategory } from '@/Core/Frontend/services/CategoryService';
import { useCartStore } from '@/Core/Frontend/stores/useCartStore';
import type { Category } from '@/Core/Frontend/types';
import CartDrawer from '@/Modules/CMS/frontend/components/cart/CartDrawer';
import { login } from '@/routes';

export function HeaderTop() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [mobileSearch, setMobileSearch] = useState('');
    const [openCartDrawer, setOpenCartDrawer] = useState<boolean>(false);
    const [isHydrated, setIsHydrated] = useState<boolean>(false);
    const { totalItems } = useCartStore();
    const { auth, configuration } = usePage<{
        configuration?: { configuration: { logo: string | null } };
    }>().props;

    const profileLabel = auth.user
        ? auth.user.name?.split(' ')[0] || 'Account'
        : 'Sign in';

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        getShowingCategory().then((catResult) => {
            setCategories(catResult.categories);
            setCategoryError(catResult.error);
        });
    }, []);

    const siteLogo = configuration?.configuration?.logo;
    const logoSrc = siteLogo ? `/storage/${siteLogo}` : undefined;
    const cartAriaLabel = isHydrated ? `Cart with ${totalItems} items` : 'Cart';

    const handleMobileSearch = (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get('/products', mobileSearch ? { search: mobileSearch } : {}, {
            preserveState: false,
        });
        setMobileSearch('');
    };

    const toggleCartDrawer = () => setOpenCartDrawer((prev) => !prev);

    return (
        <div className="sticky top-0 z-40 w-full">
            <CartDrawer open={openCartDrawer} setOpen={setOpenCartDrawer} />

            {/* ── Mobile header (< md) ── */}
            <div className="border-b border-gray-200 bg-white shadow-sm md:hidden">
                {/* Row 1: hamburger | logo centered | cart + profile */}
                <div className="relative flex h-14 items-center justify-between px-4">
                    <button
                        type="button"
                        aria-label="Open menu"
                        onClick={() => setDrawerOpen(true)}
                        className="shrink-0 cursor-pointer text-gray-700 transition-colors hover:text-primary"
                    >
                        <FiAlignLeft className="h-6 w-6" />
                    </button>

                    <Link
                        href="/"
                        className="absolute left-1/2 flex -translate-x-1/2 items-center"
                    >
                        <ImageWithFallback
                            className="h-10 w-auto max-w-36 object-contain"
                            src={logoSrc}
                            alt="logo"
                        />
                    </Link>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            aria-label={cartAriaLabel}
                            onClick={toggleCartDrawer}
                            className="relative shrink-0 cursor-pointer text-gray-700 transition-colors hover:text-primary focus:outline-none"
                        >
                            {isHydrated && totalItems > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 z-10 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-electric-500 px-1 text-[10px] leading-none font-semibold text-primary-950 tabular-nums">
                                    {totalItems}
                                </span>
                            )}
                            <ShoppingCartIcon className="h-6 w-6" />
                        </button>
                        <ProfileDropDown />
                    </div>
                </div>

                {/* Row 2: search bar */}
                <form onSubmit={handleMobileSearch} className="px-4 pb-3">
                    <div className="flex h-10 items-center gap-2.5 rounded-full bg-gray-100 px-4">
                        <MagnifyingGlassIcon className="h-4 w-4 shrink-0 text-gray-400" />
                        <input
                            type="text"
                            value={mobileSearch}
                            onChange={(e) => setMobileSearch(e.target.value)}
                            placeholder="Search Products"
                            className="flex-1 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
                        />
                        <button
                            type="button"
                            aria-label="Search by image"
                            className="shrink-0 cursor-pointer text-gray-400 transition-colors hover:text-gray-600"
                        >
                            <CameraIcon className="h-4 w-4" />
                        </button>
                    </div>
                </form>
            </div>

            {/* ── Tablet / Desktop header (md+) ── */}
            <header className="hidden border-b border-gray-200 bg-white shadow-sm md:block">
                <div className="mx-auto max-w-screen-2xl px-6 lg:px-8">
                    <div className="flex h-16 items-center gap-4 lg:h-19 lg:gap-6">
                        {/* Logo */}
                        <Link href="/" className="flex shrink-0 items-center">
                            <ImageWithFallback
                                className="h-11 w-auto max-w-40 object-contain lg:h-12 lg:max-w-48"
                                src={logoSrc}
                                alt="logo"
                            />
                        </Link>

                        {/* Search */}
                        <div className="min-w-0 flex-1">
                            <SearchInput />
                        </div>

                        {/* Right actions */}
                        <div className="flex shrink-0 items-center gap-4 lg:gap-7">
                            {/* RFQ – lg+ only */}
                            <Link
                                href="/rfqs/create"
                                className="hidden flex-col items-center gap-1 text-primary transition-colors hover:text-primary/80 lg:flex"
                            >
                                <span className="flex h-8 items-center justify-center">
                                    <SignalIcon className="h-6 w-6" />
                                </span>
                                <span className="text-xs font-medium whitespace-nowrap xl:text-sm">
                                    Post My RFQ
                                </span>
                            </Link>

                            {/* Inquiry */}
                            <Link
                                href="/inquiries/create"
                                className="flex flex-col items-center gap-1 text-gray-600 transition-colors hover:text-primary"
                            >
                                <span className="flex h-8 items-center justify-center">
                                    <FiMail className="h-6 w-6" />
                                </span>
                                <span className="hidden text-xs font-medium lg:block xl:text-sm">
                                    Inquiry
                                </span>
                            </Link>

                            {/* Cart */}
                            <button
                                type="button"
                                aria-label={cartAriaLabel}
                                onClick={toggleCartDrawer}
                                className="flex cursor-pointer flex-col items-center gap-1 text-gray-600 transition-colors hover:text-primary focus:outline-none"
                            >
                                <span className="flex h-8 items-center justify-center">
                                    <span className="relative shrink-0">
                                        {isHydrated && totalItems > 0 && (
                                            <span className="absolute top-0 -right-1 z-10 inline-flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 transform items-center justify-center rounded-full bg-electric-500 p-1 text-xs leading-none font-semibold text-primary-950">
                                                {totalItems}
                                            </span>
                                        )}
                                        <ShoppingCartIcon
                                            className="h-6 w-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </span>
                                <span className="hidden text-xs font-medium lg:block xl:text-sm">
                                    Cart
                                </span>
                            </button>

                            {/* Profile */}
                            {auth.user ? (
                                <div className="flex flex-col items-center gap-1 text-gray-600">
                                    <span className="flex h-8 items-center justify-center">
                                        <ProfileDropDown />
                                    </span>
                                    <span className="hidden max-w-24 truncate text-xs font-medium lg:block xl:text-sm">
                                        {profileLabel}
                                    </span>
                                </div>
                            ) : (
                                <Link
                                    href={login()}
                                    className="flex flex-col items-center gap-1 text-gray-600 transition-colors hover:text-primary"
                                >
                                    <span className="flex h-8 items-center justify-center">
                                        <FiUser
                                            className="h-6 w-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="hidden text-xs font-medium lg:block xl:text-sm">
                                        {profileLabel}
                                    </span>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <HeaderBottom />

            {/* Mobile navigation drawer */}
            <PagesDrawer
                open={drawerOpen}
                setOpen={setDrawerOpen}
                categories={categories}
                categoryError={categoryError}
            />
        </div>
    );
}
