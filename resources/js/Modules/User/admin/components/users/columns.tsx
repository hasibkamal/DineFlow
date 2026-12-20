import { CheckIcon } from '@heroicons/react/20/solid';
import { EyeIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import type { CellContext, ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';

import {
    Avatar,
    Badge,
    Button,
    ConfirmModal,
    CopyableCell,
    Highlight,
    Swap,
    SwapOff,
    SwapOn,
} from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { ensureString } from '@/Core/Admin/utils/misc';

import type { UserProfile } from '../../types/users/user-profile';

const STATUS_BADGE_COLOR: Record<
    string,
    'success' | 'warning' | 'error' | 'neutral'
> = {
    active: 'success',
    inactive: 'neutral',
    suspended: 'error',
};

function NameCell({
    row,
    getValue,
    column,
    table,
}: CellContext<UserProfile, unknown>) {
    const globalQuery = ensureString(table.getState().globalFilter);
    const columnQuery = ensureString(column.getFilterValue());

    return (
        <div className="flex items-center space-x-3 ltr:-ml-1 rtl:-mr-1">
            <Swap
                effect="flip"
                disabled={!row.getCanSelect()}
                onChange={(val) => row.toggleSelected(val === 'on')}
                value={row.getIsSelected() ? 'on' : 'off'}
            >
                <SwapOn className="flex size-10 items-center justify-center p-1">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-primary-500">
                        <CheckIcon className="size-5 text-white" />
                    </div>
                </SwapOn>
                <SwapOff>
                    <Avatar
                        size={10}
                        classNames={{
                            root: 'rounded-full border-2 border-dashed border-transparent p-0.5 transition-colors group-hover/tr:border-gray-400',
                            display: 'text-xs-plus',
                        }}
                        src={row.original.photo}
                        initialColor="auto"
                        name={row.original.name ?? ''}
                    />
                </SwapOff>
            </Swap>

            <Link
                href={`/admin/users/${row.original.id}`}
                className="font-medium text-gray-800 hover:text-primary-600 hover:underline"
            >
                <Highlight query={[globalQuery, columnQuery]}>
                    {(getValue() as string | null) ?? '-'}
                </Highlight>
            </Link>
        </div>
    );
}

function LastLoginAtCell({ getValue }: CellContext<UserProfile, unknown>) {
    const value = getValue() as string | null;

    if (!value) {
        return <span className="text-gray-400">Never</span>;
    }

    return <span>{new Date(value).toLocaleString()}</span>;
}

function StatusCell({ getValue }: CellContext<UserProfile, unknown>) {
    const status = getValue() as string | null;

    if (!status) {
        return <span className="text-gray-400">-</span>;
    }

    const color = STATUS_BADGE_COLOR[status] ?? 'neutral';

    return (
        <Badge color={color} variant="outlined">
            {status}
        </Badge>
    );
}

function ActionsCell({ row, table }: CellContext<UserProfile, unknown>) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [confirmDeleteLoading, setConfirmDeleteLoading] = useState(false);
    const { can } = usePermission();
    const user = row.original;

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
                {can('user.view') && (
                    <Button
                        isIcon
                        component={Link}
                        href={`/admin/users/${user.id}`}
                        variant="flat"
                        className="size-7 rounded-full"
                        data-tooltip
                        data-tooltip-content="View"
                    >
                        <EyeIcon className="size-4.5 stroke-1" />
                    </Button>
                )}
                {can('user.edit') && (
                    <Button
                        isIcon
                        component={Link}
                        href={`/admin/users/${user.id}/edit`}
                        variant="flat"
                        className="size-7 rounded-full"
                        data-tooltip
                        data-tooltip-content="Edit"
                    >
                        <PencilIcon className="size-4.5 stroke-1" />
                    </Button>
                )}
                {can('user.delete') && (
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
                        title: 'Delete User',
                        description: `Are you sure you want to delete ${user.name ?? `User #${user.id}`}? This action cannot be undone.`,
                    },
                }}
            />
        </>
    );
}

export const columns: ColumnDef<UserProfile>[] = [
    {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        cell: NameCell,
    },
    {
        id: 'phone',
        accessorKey: 'phone',
        header: 'Phone',
        cell: (props) => <CopyableCell {...props} highlight />,
    },
    {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
        cell: (props) => <CopyableCell {...props} highlight />,
    },
    {
        id: 'last_login_at',
        accessorKey: 'last_login_at',
        header: 'Last Login At',
        cell: LastLoginAtCell,
    },
    {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        cell: StatusCell,
    },
    {
        id: 'actions',
        header: () => <div className="text-right">Action</div>,
        cell: ActionsCell,
    },
];
