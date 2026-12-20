import { router } from '@inertiajs/react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useRef } from 'react';
import { toast } from 'sonner';

import { useDidUpdate } from '@/Core/Admin/composables/useDidUpdate';

import type {
    DiningTable,
    DiningTableFilters,
    DiningTablePaginated,
} from '../../types/tables/table';

interface UseTablesTableOptions {
    tables: DiningTablePaginated;
    filters?: DiningTableFilters;
    columns: ColumnDef<DiningTable>[];
    onEdit?: (row: Row<DiningTable>) => void;
}

const SEARCH_DEBOUNCE_MS = 400;

/** Builds and drives the tables datatable: tanstack-table for presentation (selection), Inertia `router.get` for server-side search/sort/pagination. */
export function useTablesTable({
    tables,
    filters,
    columns,
    onEdit,
}: UseTablesTableOptions) {
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const visit = (query: Partial<DiningTableFilters>) => {
        router.get(
            '/admin/cms/tables',
            {
                search: filters?.search,
                sort_by: filters?.sort_by ?? 'number',
                sort_direction: filters?.sort_direction ?? 'asc',
                per_page: tables.per_page,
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
            '/admin/cms/tables',
            {
                search: filters?.search,
                sort_by: filters?.sort_by ?? 'number',
                sort_direction: filters?.sort_direction ?? 'asc',
                per_page: tables.per_page,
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
        row: Row<DiningTable>,
        options?: { onFinish?: () => void },
    ) => {
        router.delete(`/admin/cms/tables/${row.original.id}`, {
            onSuccess: () => toast.success('DiningTable deleted successfully'),
            onError: () => toast.error('Failed to delete table'),
            onFinish: options?.onFinish,
        });
    };

    const deleteRows = async (rows: Row<DiningTable>[]) => {
        for (const row of rows) {
            await new Promise<void>((resolve) => {
                router.delete(`/admin/cms/tables/${row.original.id}`, {
                    preserveScroll: true,
                    onFinish: () => resolve(),
                });
            });
        }

        toast.success('Selected tables deleted successfully');
    };

    const table = useReactTable({
        data: tables.data,
        columns,
        meta: {
            deleteRow,
            deleteRows,
            editRow: onEdit,
        },
        getCoreRowModel: getCoreRowModel(),
        enableRowSelection: true,
    });

    useDidUpdate(() => table.resetRowSelection(), [tables.data]);

    return {
        table,
        rows: table.getRowModel().rows,
        setSearch,
        setPerPage,
        goToPage,
        toggleSort,
    };
}
