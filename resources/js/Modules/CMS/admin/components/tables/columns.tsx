import { EyeIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import type { CellContext, ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';

import {
    Badge,
    Button,
    ConfirmModal,
    Highlight,
} from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { ensureString } from '@/Core/Admin/utils/misc';

import type { DiningTable, DiningTableStatus } from '../../types/tables/table';

const STATUS_BADGE_COLOR: Record<DiningTableStatus, 'success' | 'neutral'> = {
    active: 'success',
    inactive: 'neutral',
};

function formatDate(value: string | null): string {
    return value
        ? new Date(value).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : '-';
}

function NumberCell({ row, column, table }: CellContext<DiningTable, unknown>) {
    const globalQuery = ensureString(table.getState().globalFilter);
    const columnQuery = ensureString(column.getFilterValue());
    const diningTable = row.original;

    return (
        <Link
            href={`/admin/cms/tables/${diningTable.id}`}
            className="font-medium text-gray-800 hover:text-primary-600 hover:underline"
        >
            Table{' '}
            <Highlight query={[globalQuery, columnQuery]}>
                {String(diningTable.number)}
            </Highlight>
        </Link>
    );
}

function StatusCell({ getValue }: CellContext<DiningTable, unknown>) {
    const status = getValue() as DiningTableStatus | null;

    if (!status) {
        return <span className="text-gray-400">-</span>;
    }

    return (
        <Badge
            color={STATUS_BADGE_COLOR[status] ?? 'neutral'}
            variant="outlined"
        >
            {status}
        </Badge>
    );
}

function CreatedAtCell({ getValue }: CellContext<DiningTable, unknown>) {
    return <span>{formatDate(getValue() as string | null)}</span>;
}

function ActionsCell({ row, table }: CellContext<DiningTable, unknown>) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [confirmDeleteLoading, setConfirmDeleteLoading] = useState(false);
    const { can } = usePermission();
    const diningTable = row.original;

    const handleDelete = () => {
        setConfirmDeleteLoading(true);
        table.options.meta?.deleteRow?.(row, {
            onFinish: () => {
                setConfirmDeleteLoading(false);
                setDeleteModalOpen(false);
            },
        });
    };

    return (
        <>
            <div className="flex justify-end gap-1">
                {can('cms.table.view') && (
                    <Button
                        isIcon
                        component={Link}
                        href={`/admin/cms/tables/${diningTable.id}`}
                        variant="flat"
                        className="size-7 rounded-full"
                        data-tooltip
                        data-tooltip-content="View"
                    >
                        <EyeIcon className="size-4.5 stroke-1" />
                    </Button>
                )}
                {can('cms.table.edit') && (
                    <Button
                        isIcon
                        onClick={() => table.options.meta?.editRow?.(row)}
                        variant="flat"
                        className="size-7 rounded-full"
                        data-tooltip
                        data-tooltip-content="Edit"
                    >
                        <PencilIcon className="size-4.5 stroke-1" />
                    </Button>
                )}
                {can('cms.table.delete') && (
                    <Button
                        isIcon
                        color="error"
                        variant="flat"
                        className="size-7 rounded-full"
                        data-tooltip
                        data-tooltip-content="Delete"
                        onClick={() => setDeleteModalOpen(true)}
                    >
                        <TrashIcon className="size-4.5 stroke-1" />
                    </Button>
                )}
            </div>

            <ConfirmModal
                show={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onOk={handleDelete}
                confirmLoading={confirmDeleteLoading}
                messages={{
                    pending: {
                        title: 'Delete Table',
                        description: `Are you sure you want to delete table ${diningTable.number}? This action cannot be undone.`,
                    },
                }}
            />
        </>
    );
}

export const columns: ColumnDef<DiningTable>[] = [
    { id: 'number', accessorKey: 'number', header: 'Number', cell: NumberCell },
    { id: 'status', accessorKey: 'status', header: 'Status', cell: StatusCell },
    {
        id: 'created_at',
        accessorKey: 'created_at',
        header: 'Created',
        cell: CreatedAtCell,
    },
    {
        id: 'actions',
        header: () => <div className="text-right">Action</div>,
        cell: ActionsCell,
    },
];
