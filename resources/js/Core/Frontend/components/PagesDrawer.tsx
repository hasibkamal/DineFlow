import {
    Dialog,
    DialogPanel,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { SignalIcon } from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDownIcon, Headphones, ShieldCheck } from 'lucide-react';
import { Fragment, useState } from 'react';
import type { Category as CategoryType } from '@/Core/Frontend/types';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';
import { login } from '@/routes';

interface PagesDrawerProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    categories?: CategoryType[];
    categoryError?: string | null;
}

const CATEGORY_LIMIT = 5;

const PagesDrawer: React.FC<PagesDrawerProps> = ({
    open,
    setOpen,
    categories,
    categoryError,
}) => {
    const { auth } = usePage().props;
    const [categoriesOpen, setCategoriesOpen] = useState(true);
    const user = auth.user;
    const photoPath = user?.profile?.photo;
    const avatarUrl = photoPath ? `/storage/${photoPath}` : undefined;
    const close = () => setOpen(false);

    const topCats = (categories ?? []).slice(0, CATEGORY_LIMIT);
    const hasMore = (categories ?? []).length > CATEGORY_LIMIT;

    const catName = (cat: CategoryType) =>
        String(cat.name ?? '') || String(cat.name);

    return (
        <Transition show={open} as={Fragment}>
            <Dialog
                as="div"
                className="relative z-50 md:hidden"
                onClose={setOpen}
            >
                {/* Backdrop */}
                <TransitionChild
                    as={Fragment}
                    enter="transition-opacity ease-linear duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="transition-opacity ease-linear duration-300"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40" />
                </TransitionChild>

                <div className="fixed inset-0 z-50 flex">
                    <TransitionChild
                        as={Fragment}
                        enter="transition ease-in-out duration-300 transform"
                        enterFrom="-translate-x-full"
                        enterTo="translate-x-0"
                        leave="transition ease-in-out duration-300 transform"
                        leaveFrom="translate-x-0"
                        leaveTo="-translate-x-full"
                    >
                        <DialogPanel className="relative flex w-72 flex-col overflow-y-auto bg-white shadow-xl">
                            {/* Account — signed-in user or a prompt to sign in */}
                            {user ? (
                                <Link
                                    href="/profile"
                                    onClick={close}
                                    className="flex items-center gap-3 px-5 py-4"
                                >
                                    {avatarUrl ? (
                                        <img
                                            src={avatarUrl}
                                            width={40}
                                            height={40}
                                            className="h-10 w-10 rounded-full object-cover"
                                            alt={user?.name || 'User'}
                                        />
                                    ) : (
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-base font-bold text-primary">
                                            {user?.name?.charAt(0) || 'U'}
                                        </div>
                                    )}
                                    <span className="min-w-0 truncate text-sm font-semibold text-gray-900">
                                        {user?.name || 'User'}
                                    </span>
                                </Link>
                            ) : (
                                <div className="flex items-center gap-3 px-5 py-4">
                                    <Link
                                        href={login()}
                                        onClick={close}
                                        className="text-sm font-semibold text-primary hover:underline"
                                    >
                                        Sign in to get started
                                    </Link>
                                </div>
                            )}

                            <div className="border-t border-gray-100" />

                            {/* Categories */}
                            <div className="px-5 pt-4 pb-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCategoriesOpen((prev) => !prev)
                                    }
                                    aria-expanded={categoriesOpen}
                                    className={`flex w-full cursor-pointer items-center gap-2 text-left ${categoriesOpen ? 'mb-3' : ''}`}
                                >
                                    <span className="text-sm font-semibold text-gray-800">
                                        Categories
                                    </span>
                                    <ChevronDownIcon
                                        className={`ml-auto h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${categoriesOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {categoriesOpen && (
                                    <>
                                        {categoryError ? (
                                            <p className="text-xs text-red-500">
                                                {categoryError}
                                            </p>
                                        ) : (
                                            <ul className="space-y-2.5 pl-6">
                                                {topCats.map((cat) => (
                                                    <li key={cat.id}>
                                                        <Link
                                                            href={buildCategoryProductsUrl(
                                                                {
                                                                    categorySlug:
                                                                        cat.slug,
                                                                },
                                                            )}
                                                            onClick={close}
                                                            className="text-sm leading-snug text-gray-700 hover:text-primary"
                                                        >
                                                            {catName(cat)}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        {hasMore && (
                                            <Link
                                                href="/products"
                                                onClick={close}
                                                className="mt-3 inline-block pl-6 text-sm font-medium text-primary hover:text-primary hover:underline"
                                            >
                                                View More...
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>

                            <div className="border-t border-gray-100" />

                            {/* Menu items */}
                            <nav className="px-5">
                                <Link
                                    href="/rfqs/create"
                                    onClick={close}
                                    className="flex items-center gap-3 py-3.5 text-sm text-gray-700 transition-colors hover:text-primary"
                                >
                                    <SignalIcon className="h-5 w-5 shrink-0 text-gray-500" />
                                    Post Sourcing Request
                                </Link>

                                <div className="border-t border-gray-100" />

                                <Link
                                    href="/help"
                                    onClick={close}
                                    className="flex items-center gap-3 py-3.5 text-sm text-gray-700 transition-colors hover:text-primary"
                                >
                                    <Headphones
                                        className="h-5 w-5 shrink-0 text-primary"
                                        strokeWidth={1.8}
                                    />
                                    Help
                                </Link>

                                <div className="border-t border-gray-100" />

                                <Link
                                    href="/privacy-policy"
                                    onClick={close}
                                    className="flex items-center gap-3 py-3.5 text-sm text-gray-700 transition-colors hover:text-primary"
                                >
                                    <ShieldCheck
                                        className="h-5 w-5 shrink-0 text-gray-500"
                                        strokeWidth={1.8}
                                    />
                                    Privacy Policy
                                </Link>
                            </nav>
                        </DialogPanel>
                    </TransitionChild>
                </div>
            </Dialog>
        </Transition>
    );
};

export default PagesDrawer;
