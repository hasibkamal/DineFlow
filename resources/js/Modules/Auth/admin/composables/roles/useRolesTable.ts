import { router } from '@inertiajs/react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useRef } from 'react';
import { toast } from 'sonner';

import { useDidUpdate } from '@/Core/Admin/composables/useDidUpdate';

import type { Role, RoleFilters, RolePaginated } from '../../types/roles/role';

interface UseRolesTableOptions {
    roles: RolePaginated;
    filters?: RoleFilters;
    columns: ColumnDef<Role>[];
    onEdit?: (row: Row<Role>) => void;
}

const SEARCH_DEBOUNCE_MS = 400;

/** Builds and drives the roles datatable: tanstack-table for presentation (selection), Inertia `router.get` for server-side search/sort/pagination. */
export function useRolesTable({
    roles,
    filters,
    columns,
    onEdit,
}: UseRolesTableOptions) {
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const visit = (
        query: Partial<RoleFilters & { page: number; per_page: number }>,
    ) => {
        router.get(
            '/admin/roles',
            {
                search: filters?.search,
                type: filters?.type,
                sort_by: filters?.sort_by ?? 'id',
                sort_direction: filters?.sort_direction ?? 'desc',
                per_page: roles.per_page,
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

    const setType = (type: string | 'all') =>
        visit({ type: type === 'all' ? undefined : type });

    const setPerPage = (perPage: number) => visit({ per_page: perPage });

    const goToPage = (page: number) => visit({ page });

    const toggleSort = (columnId: string) => {
        const nextDirection =
            filters?.sort_by === columnId && filters?.sort_direction === 'asc'
                ? 'desc'
                : 'asc';
        visit({ sort_by: columnId, sort_direction: nextDirection });
    };

    const deleteRow = (row: Row<Role>, options?: { onFinish?: () => void }) => {
        router.delete(`/admin/roles/${row.original.id}`, {
            onSuccess: () => toast.success('Role deleted successfully'),
            onError: (errors) =>
                toast.error(errors.role ?? 'Failed to delete role'),
            onFinish: options?.onFinish,
        });
    };

    const table = useReactTable({
        data: roles.data,
        columns,
        meta: {
            deleteRow,
            editRow: onEdit,
        },
        getCoreRowModel: getCoreRowModel(),
    });

    useDidUpdate(() => table.resetRowSelection(), [roles.data]);

    return {
        table,
        rows: table.getRowModel().rows,
        setSearch,
        setType,
        setPerPage,
        goToPage,
        toggleSort,
    };
}
