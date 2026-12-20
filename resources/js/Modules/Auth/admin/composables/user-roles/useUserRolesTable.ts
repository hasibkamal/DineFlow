import { router } from '@inertiajs/react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useRef } from 'react';

import { useDidUpdate } from '@/Core/Admin/composables/useDidUpdate';

import type {
    UserRoleFilters,
    UserWithRoles,
    UserWithRolesPaginated,
} from '../../types/user-roles/user';

interface UseUserRolesTableOptions {
    users: UserWithRolesPaginated;
    filters?: UserRoleFilters;
    columns: ColumnDef<UserWithRoles>[];
    onEdit?: (row: Row<UserWithRoles>) => void;
}

const SEARCH_DEBOUNCE_MS = 400;

/** Builds and drives the user-roles datatable: tanstack-table for presentation, Inertia `router.get` for server-side search/sort/pagination. */
export function useUserRolesTable({
    users,
    filters,
    columns,
    onEdit,
}: UseUserRolesTableOptions) {
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const visit = (
        query: Partial<UserRoleFilters & { page: number; per_page: number }>,
    ) => {
        router.get(
            '/admin/user-roles',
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

    const goToPage = (page: number) => visit({ page });

    const toggleSort = (columnId: string) => {
        const nextDirection =
            filters?.sort_by === columnId && filters?.sort_direction === 'asc'
                ? 'desc'
                : 'asc';
        visit({ sort_by: columnId, sort_direction: nextDirection });
    };

    const table = useReactTable({
        data: users.data,
        columns,
        meta: {
            editRow: onEdit,
        },
        getCoreRowModel: getCoreRowModel(),
    });

    useDidUpdate(() => table.resetRowSelection(), [users.data]);

    return {
        table,
        rows: table.getRowModel().rows,
        setSearch,
        setPerPage,
        goToPage,
        toggleSort,
    };
}
