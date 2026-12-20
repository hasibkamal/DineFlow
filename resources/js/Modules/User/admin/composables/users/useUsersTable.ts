import { router } from '@inertiajs/react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useRef } from 'react';
import { toast } from 'sonner';

import type { ItemViewType } from '@/Core/Admin/components/ItemViewTypeSelect';
import { useDidUpdate } from '@/Core/Admin/composables/useDidUpdate';
import { useLocalStorage } from '@/Core/Admin/composables/useLocalStorage';

import type {
    UserProfile,
    UserProfileFilters,
    UserProfilePaginated,
} from '../../types/users/user-profile';

interface UseUsersTableOptions {
    users: UserProfilePaginated;
    filters?: UserProfileFilters;
    columns: ColumnDef<UserProfile>[];
}

const SEARCH_DEBOUNCE_MS = 400;

/** Builds and drives the users datatable: tanstack-table for presentation (selection, view type), Inertia `router.get` for server-side search/sort/pagination. */
export function useUsersTable({
    users,
    filters,
    columns,
}: UseUsersTableOptions) {
    const [viewType, setViewType] = useLocalStorage<ItemViewType>(
        'users-table-view-type',
        'list',
    );

    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const visit = (query: Partial<UserProfileFilters>) => {
        router.get(
            '/admin/users',
            {
                search: filters?.search,
                sort_by: filters?.sort_by ?? 'id',
                sort_direction: filters?.sort_direction ?? 'desc',
                per_page: users.per_page,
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
            () => visit({ search }),
            SEARCH_DEBOUNCE_MS,
        );
    };

    const setPerPage = (perPage: number) => visit({ per_page: perPage });

    const goToPage = (page: number) => {
        router.get(
            '/admin/users',
            {
                search: filters?.search,
                sort_by: filters?.sort_by ?? 'id',
                sort_direction: filters?.sort_direction ?? 'desc',
                per_page: users.per_page,
                page,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const toggleSort = (columnId: string) => {
        const nextDirection =
            filters?.sort_by === columnId && filters?.sort_direction === 'asc'
                ? 'desc'
                : 'asc';
        visit({ sort_by: columnId, sort_direction: nextDirection });
    };

    const deleteRow = (
        row: Row<UserProfile>,
        options?: { onFinish?: () => void },
    ) => {
        router.delete(`/admin/users/${row.original.user_id}`, {
            onSuccess: () => toast.success('User deleted successfully'),
            onError: () => toast.error('Failed to delete user'),
            onFinish: options?.onFinish,
        });
    };

    const deleteRows = async (rows: Row<UserProfile>[]) => {
        for (const row of rows) {
            await new Promise<void>((resolve) => {
                router.delete(`/admin/users/${row.original.user_id}`, {
                    preserveScroll: true,
                    onFinish: () => resolve(),
                });
            });
        }

        toast.success('Selected users deleted successfully');
    };

    const table = useReactTable({
        data: users.data,
        columns,
        state: {
            viewType,
        },
        meta: {
            deleteRow,
            deleteRows,
            setViewType,
        },
        getCoreRowModel: getCoreRowModel(),
        enableRowSelection: true,
    });

    useDidUpdate(() => table.resetRowSelection(), [users.data]);

    return {
        table,
        rows: table.getRowModel().rows,
        viewType,
        setSearch,
        setPerPage,
        goToPage,
        toggleSort,
    };
}
