import { router } from '@inertiajs/react';
import { useRef } from 'react';
import { toast } from 'sonner';

import {
    destroy,
    index,
    toggleActive as toggleActiveRoute,
} from '@/routes/admin/products';

import type { Product, ProductFilters } from '../../types/products/product';

type Query = Record<string, string | number | undefined>;

/** Filters and actions of the products grid; filtering runs on the server through query parameters. */
export function useProductMenu(filters: ProductFilters = {}) {
    const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const current: Query = {
        search: filters.search || undefined,
        status:
            filters.status && filters.status !== 'all'
                ? filters.status
                : undefined,
        category: filters.category || undefined,
    };

    const visit = (changes: Query) =>
        router.get(
            index.url(),
            Object.fromEntries(
                Object.entries({ ...current, ...changes }).filter(
                    ([, value]) => value !== undefined && value !== '',
                ),
            ),
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const setCategory = (category: number | null) =>
        visit({ category: category ?? undefined, page: undefined });
    const setStatus = (status: string) =>
        visit({
            status: status === 'all' ? undefined : status,
            page: undefined,
        });
    const setSearch = (search: string) => {
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(
            () =>
                visit({ search: search.trim() || undefined, page: undefined }),
            300,
        );
    };
    const goToPage = (page: number) => visit({ page });
    const setPerPage = (perPage: number) =>
        visit({ per_page: perPage, page: undefined });

    const toggleActive = (product: Product) =>
        router.post(
            toggleActiveRoute.url(product.id),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => toast.error('Could not change the product'),
            },
        );

    const remove = (product: Product, onFinish: () => void) =>
        router.delete(destroy.url(product.id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Product deleted'),
            onError: () => toast.error('Failed to delete product'),
            onFinish,
        });

    return {
        setCategory,
        setStatus,
        setSearch,
        goToPage,
        setPerPage,
        toggleActive,
        remove,
    };
}
