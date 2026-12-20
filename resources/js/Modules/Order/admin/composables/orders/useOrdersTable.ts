import { router } from '@inertiajs/react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useRef } from 'react';
import { toast } from 'sonner';

import { useDidUpdate } from '@/Core/Admin/composables/useDidUpdate';

import type {
    Order,
    OrderFilters,
    OrderPaginated,
    OrderStatus,
    PaymentStatus,
} from '../../types/orders/order';

const SEARCH_DEBOUNCE_MS = 400;

interface UseOrdersTableOptions {
    orders: OrderPaginated;
    filters?: OrderFilters;
    columns: ColumnDef<Order>[];
    onEdit?: (row: Row<Order>) => void;
}

/** Builds and drives the orders datatable: tanstack-table for presentation (selection), Inertia `router.get` for server-side search/filter/sort/pagination. */
export function useOrdersTable({
    orders,
    filters,
    columns,
    onEdit,
}: UseOrdersTableOptions) {
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const currentQuery = () => ({
        search: filters?.search,
        order_status: filters?.order_status,
        payment_status: filters?.payment_status,
        sort_by: filters?.sort_by ?? 'id',
        sort_direction: filters?.sort_direction ?? 'desc',
        per_page: orders.per_page,
    });

    const visit = (query: Partial<OrderFilters> & { page?: number }) => {
        router.get(
            '/admin/orders',
            { ...currentQuery(), ...query },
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

    const setOrderStatus = (status: OrderStatus | undefined) =>
        visit({ order_status: status });

    const setPaymentStatus = (status: PaymentStatus | undefined) =>
        visit({ payment_status: status });

    const goToPage = (page: number) => visit({ page });

    const toggleSort = (columnId: string) => {
        const nextDirection =
            filters?.sort_by === columnId && filters?.sort_direction === 'asc'
                ? 'desc'
                : 'asc';
        visit({ sort_by: columnId, sort_direction: nextDirection });
    };

    const deleteRow = (
        row: Row<Order>,
        options?: { onFinish?: () => void },
    ) => {
        router.delete(`/admin/orders/${row.original.id}`, {
            preserveScroll: true,
            onSuccess: () => toast.success('Order deleted successfully'),
            onError: () => toast.error('Failed to delete order'),
            onFinish: options?.onFinish,
        });
    };

    const deleteRows = async (rows: Row<Order>[]) => {
        for (const row of rows) {
            await new Promise<void>((resolve) => {
                router.delete(`/admin/orders/${row.original.id}`, {
                    preserveScroll: true,
                    onFinish: () => resolve(),
                });
            });
        }

        toast.success('Selected orders deleted successfully');
    };

    const table = useReactTable({
        data: orders.data,
        columns,
        meta: {
            deleteRow,
            deleteRows,
            editRow: onEdit,
        },
        getCoreRowModel: getCoreRowModel(),
        enableRowSelection: true,
    });

    useDidUpdate(() => table.resetRowSelection(), [orders.data]);

    return {
        table,
        rows: table.getRowModel().rows,
        setSearch,
        setPerPage,
        setOrderStatus,
        setPaymentStatus,
        goToPage,
        toggleSort,
    };
}
