import { router } from '@inertiajs/react';
import { useRef } from 'react';

import type { ProductFilters } from '@/Modules/Product/frontend/types/products/product';

const SEARCH_DEBOUNCE_MS = 400;

interface UseProductFiltersOptions {
    filters?: ProductFilters;
}

type FilterQuery = Partial<ProductFilters>;

/** Drives the storefront product listing's server-side search/filter/sort via Inertia `router.get`. */
export function useProductFilters({ filters }: UseProductFiltersOptions) {
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const visit = (query: FilterQuery) => {
        router.get(
            '/products',
            {
                search: filters?.search,
                category: filters?.category,
                sort_by: filters?.sort_by ?? 'sort_order',
                sort_direction: filters?.sort_direction ?? 'asc',
                ...query,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const setSearch = (search: string) => {
        if (searchDebounce.current) {
            clearTimeout(searchDebounce.current);
        }

        searchDebounce.current = setTimeout(
            () => visit({ search: search || undefined }),
            SEARCH_DEBOUNCE_MS,
        );
    };

    const setFilter = (key: 'category', value: string) =>
        visit({ [key]: value || undefined });

    const setSort = (sortBy: string, sortDirection: 'asc' | 'desc') =>
        visit({ sort_by: sortBy, sort_direction: sortDirection });

    const clearFilters = () =>
        router.get(
            '/products',
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );

    return { setSearch, setFilter, setSort, clearFilters };
}
