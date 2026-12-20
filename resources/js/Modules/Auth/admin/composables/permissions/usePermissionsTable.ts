import { router } from '@inertiajs/react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useRef } from 'react';
import { toast } from 'sonner';

import { useDidUpdate } from '@/Core/Admin/composables/useDidUpdate';

import type {
    Permission,
    PermissionFilters,
    PermissionPaginated,
} from '../../types/permissions/permission';

interface UsePermissionsTableOptions {
    permissions: PermissionPaginated;
    filters?: PermissionFilters;
    columns: ColumnDef<Permission>[];
    onEdit?: (row: Row<Permission>) => void;
}

const SEARCH_DEBOUNCE_MS = 400;

/** Builds and drives the permissions datatable: tanstack-table for presentation (selection), Inertia `router.get` for server-side search/sort/pagination. */
export function usePermissionsTable({
    permissions,
    filters,
    columns,
    onEdit,
}: UsePermissionsTableOptions) {
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const visit = (
        query: Partial<PermissionFilters & { page: number; per_page: number }>,
    ) => {
        router.get(
            '/admin/permissions',
            {
                search: filters?.search,
                sort_by: filters?.sort_by ?? 'id',
                sort_direction: filters?.sort_direction ?? 'desc',
                per_page: permissions.per_page,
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

    const deleteRow = (
        row: Row<Permission>,
        options?: { onFinish?: () => void },
    ) => {
        router.delete(`/admin/permissions/${row.original.id}`, {
            onSuccess: () => toast.success('Permission deleted successfully'),
            onError: (errors) =>
                toast.error(errors.permission ?? 'Failed to delete permission'),
            onFinish: options?.onFinish,
        });
    };

    const table = useReactTable({
        data: permissions.data,
        columns,
        meta: {
            deleteRow,
            editRow: onEdit,
        },
        getCoreRowModel: getCoreRowModel(),
    });

    useDidUpdate(() => table.resetRowSelection(), [permissions.data]);

    return {
        table,
        rows: table.getRowModel().rows,
        setSearch,
        setPerPage,
        goToPage,
        toggleSort,
    };
}
