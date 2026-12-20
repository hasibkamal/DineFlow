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
import type { ColorType } from '@/Core/Admin/utils/colors';
import { ensureString } from '@/Core/Admin/utils/misc';

import type { Role } from '../../types/roles/role';

function NameCell({
    row,
    getValue,
    column,
    table,
}: CellContext<Role, unknown>) {
    const globalQuery = ensureString(table.getState().globalFilter);
    const columnQuery = ensureString(column.getFilterValue());

    return (
        <Link
            href={`/admin/roles/${row.original.id}`}
            className="font-medium text-gray-800 hover:text-primary-600 hover:underline"
        >
            <Highlight query={[globalQuery, columnQuery]}>
                {(getValue() as string | null) ?? '-'}
            </Highlight>
        </Link>
    );
}

const TYPE_COLORS: Record<string, ColorType> = {
    core: 'error',
    company: 'info',
    customer: 'success',
    vendor: 'warning',
};

function TypeCell({ getValue }: CellContext<Role, unknown>) {
    const type = getValue() as string;

    return (
        <Badge
            color={TYPE_COLORS[type] ?? 'neutral'}
            variant="outlined"
            className="capitalize"
        >
            {type}
        </Badge>
    );
}

function GuardNameCell({ getValue }: CellContext<Role, unknown>) {
    return (
        <Badge color="neutral" variant="outlined">
            {getValue() as string}
        </Badge>
    );
}

function CreatedAtCell({ getValue }: CellContext<Role, unknown>) {
    const value = getValue() as string | null;

    if (!value) {
        return <span>-</span>;
    }

    const date = new Date(value);

    if (isNaN(date.getTime())) {
        return <span>-</span>;
    }

    return (
        <span>
            {date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            })}
        </span>
    );
}

function ActionsCell({ row, table }: CellContext<Role, unknown>) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [confirmDeleteLoading, setConfirmDeleteLoading] = useState(false);
    const { can } = usePermission();
    const role = row.original;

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
                {can('role.view') && (
                    <Button
                        isIcon
                        component={Link}
                        href={`/admin/roles/${role.id}`}
                        variant="flat"
                        className="size-7 rounded-full"
                        data-tooltip
                        data-tooltip-content="View"
                    >
                        <EyeIcon className="size-4.5 stroke-1" />
                    </Button>
                )}
                {can('role.edit') && (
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
                {can('role.delete') && (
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
                        title: 'Delete Role',
                        description: `Are you sure you want to delete ${role.name}? This action cannot be undone.`,
                    },
                }}
            />
        </>
    );
}

export const columns: ColumnDef<Role>[] = [
    {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        cell: NameCell,
    },
    {
        id: 'type',
        accessorKey: 'type',
        header: 'Type',
        cell: TypeCell,
    },
    {
        id: 'guard_name',
        accessorKey: 'guard_name',
        header: 'Guard Name',
        cell: GuardNameCell,
    },
    {
        id: 'created_at',
        accessorKey: 'created_at',
        header: 'Created At',
        cell: CreatedAtCell,
    },
    {
        id: 'actions',
        header: () => <div className="text-right">Action</div>,
        cell: ActionsCell,
    },
];
