import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpDown, ChevronRight, Home } from 'lucide-react';
import { useState } from 'react';
import { IoCloseOutline, IoFilterOutline } from 'react-icons/io5';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Core/Frontend/components/select';
import ProductCard from '@/Modules/Product/frontend/components/products/ProductCard';
import ProductListFilters from '@/Modules/Product/frontend/components/products/ProductListFilters';
import { useProductFilters } from '@/Modules/Product/frontend/composables/products/useProductFilters';
import type {
    ProductCategory,
    ProductFilters,
    ProductPaginated,
} from '@/Modules/Product/frontend/types/products/product';

interface ProductsIndexProps {
    products: ProductPaginated;
    filters: ProductFilters;
    categories: ProductCategory[];
    [key: string]: unknown;
}

const sortOptions: {
    value: string;
    label: string;
    sortBy: string;
    sortDirection: 'asc' | 'desc';
}[] = [
    {
        value: 'sort_order:asc',
        label: 'Sort: Default',
        sortBy: 'sort_order',
        sortDirection: 'asc',
    },
    {
        value: 'created_at:desc',
        label: 'Sort: Newest',
        sortBy: 'created_at',
        sortDirection: 'desc',
    },
    {
        value: 'name:asc',
        label: 'Name: A to Z',
        sortBy: 'name',
        sortDirection: 'asc',
    },
];

export default function ProductsIndex() {
    const { props } = usePage<ProductsIndexProps>();
    const { products, filters, categories } = props;

    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const { setSearch, setFilter, setSort, clearFilters } = useProductFilters({
        filters,
    });

    const activeFilterCount = [filters.category].filter(
        (value) => value !== undefined && value !== null && value !== '',
    ).length;

    const currentSort = `${filters.sort_by ?? 'sort_order'}:${filters.sort_direction ?? 'asc'}`;

    const filterSidebarProps = {
        filters,
        categories,
        activeFilterCount,
        onSearch: setSearch,
        onFilterChange: setFilter,
        onClear: clearFilters,
    };

    return (
        <>
            <Head title="Products" />

            <div className="min-h-screen bg-white">
                <div className="mx-auto max-w-screen-2xl px-3 py-8 sm:px-10">
                    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link
                            href="/"
                            className="flex items-center gap-1 hover:text-foreground"
                        >
                            <Home className="h-4 w-4" /> Home
                        </Link>
                        <ChevronRight className="h-3 w-3" />
                        <span className="text-foreground">Products</span>
                    </nav>
                </div>

                <div className="mx-auto max-w-screen-2xl px-3 pb-10 sm:px-10">
                    {/* Controls bar */}
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <p className="text-sm text-muted-foreground">
                            {products.from ?? 0}-{products.to ?? 0} of{' '}
                            {products.total} products
                        </p>
                        <div className="flex items-center gap-3">
                            <Select
                                value={currentSort}
                                onValueChange={(value) => {
                                    const option = sortOptions.find(
                                        (o) => o.value === value,
                                    );

                                    if (option) {
                                        setSort(
                                            option.sortBy,
                                            option.sortDirection,
                                        );
                                    }
                                }}
                            >
                                <SelectTrigger className="cursor-pointer bg-card">
                                    <ArrowUpDown />
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent align="end">
                                    {sortOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                            className="cursor-pointer"
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <button
                                type="button"
                                onClick={() => setShowMobileFilters((v) => !v)}
                                className={`relative flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors md:hidden ${showMobileFilters ? 'border-primary text-primary' : 'border-border hover:border-primary'}`}
                            >
                                {showMobileFilters ? (
                                    <IoCloseOutline className="h-4 w-4" />
                                ) : (
                                    <IoFilterOutline className="h-4 w-4" />
                                )}
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {showMobileFilters && (
                        <div className="mb-6 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs md:hidden">
                            <ProductListFilters {...filterSidebarProps} />
                        </div>
                    )}

                    <div className="flex gap-6">
                        <aside className="hidden w-64 shrink-0 md:block">
                            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-border/60 bg-card shadow-xs">
                                <ProductListFilters {...filterSidebarProps} />
                            </div>
                        </aside>

                        <div className="min-w-0 flex-1">
                            {products.data.length === 0 ? (
                                <div className="py-20 text-center">
                                    <p className="mb-4 text-lg text-muted-foreground">
                                        No products found.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="rounded-md border border-border px-4 py-2 text-sm hover:border-primary"
                                    >
                                        Clear filters
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {products.data.map((product) => (
                                            <ProductCard
                                                key={product.id}
                                                product={product}
                                            />
                                        ))}
                                    </div>

                                    {products.last_page > 1 && (
                                        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                                            {products.links.map(
                                                (link, index) =>
                                                    link.url ? (
                                                        <Link
                                                            key={index}
                                                            href={link.url}
                                                            preserveScroll
                                                            className={`rounded-md px-3 py-2 text-sm font-medium ${
                                                                link.active
                                                                    ? 'bg-primary text-primary-foreground'
                                                                    : 'border border-border text-foreground hover:border-primary'
                                                            }`}
                                                        >
                                                            {link.label
                                                                .replace(
                                                                    '&laquo;',
                                                                    '«',
                                                                )
                                                                .replace(
                                                                    '&raquo;',
                                                                    '»',
                                                                )}
                                                        </Link>
                                                    ) : (
                                                        <span
                                                            key={index}
                                                            className="cursor-not-allowed rounded-md px-3 py-2 text-sm font-medium text-muted-foreground"
                                                        >
                                                            {link.label
                                                                .replace(
                                                                    '&laquo;',
                                                                    '«',
                                                                )
                                                                .replace(
                                                                    '&raquo;',
                                                                    '»',
                                                                )}
                                                        </span>
                                                    ),
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
