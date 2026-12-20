import { EyeIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import type { CellContext, ColumnDef } from '@tanstack/react-table';

import { Avatar, Badge, Button, Highlight } from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import type { ColorType } from '@/Core/Admin/utils/colors';
import { ensureString } from '@/Core/Admin/utils/misc';

import type { Role, UserWithRoles } from '../../types/user-roles/user';

function NameCell({
    row,
    getValue,
    column,
    table,
}: CellContext<UserWithRoles, unknown>) {
    const globalQuery = ensureString(table.getState().globalFilter);
    const columnQuery = ensureString(column.getFilterValue());

    return (
        <div className="flex items-center space-x-3 ltr:-ml-1 rtl:-mr-1">
            <Avatar
                size={12}
                classNames={{
                    root: 'rounded-lg border border-gray-200 transition-colors group-hover/tr:border-gray-400',
                    display: 'rounded-[inherit] text-sm font-semibold',
                }}
                src={null}
                initialColor="neutral"
                name={row.original.name ?? ''}
            />

            <Link
                href={`/admin/user-roles/${row.original.id}`}
                className="font-medium text-gray-800 hover:text-primary-600 hover:underline"
            >
                <Highlight query={[globalQuery, columnQuery]}>
                    {(getValue() as string | null) ?? '-'}
                </Highlight>
            </Link>
        </div>
    );
}

function EmailCell({ getValue }: CellContext<UserWithRoles, unknown>) {
    return <span className="text-gray-600">{getValue() as string}</span>;
}

const TYPE_COLORS: Record<string, ColorType> = {
    core: 'error',
    company: 'info',
    customer: 'success',
    vendor: 'warning',
};

function RolesCell({ getValue }: CellContext<UserWithRoles, unknown>) {
    const roles = getValue() as Role[];

    if (roles.length === 0) {
        return <span className="text-gray-400">No roles</span>;
    }

    return (
        <div className="flex flex-wrap gap-1">
            {roles.map((role) => (
                <Badge
                    key={role.id}
                    color={TYPE_COLORS[role.type] ?? 'neutral'}
                    variant="outlined"
                >
                    {role.name}
                </Badge>
            ))}
        </div>
    );
}

function CreatedAtCell({ getValue }: CellContext<UserWithRoles, unknown>) {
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

function ActionsCell({ row, table }: CellContext<UserWithRoles, unknown>) {
    const { can } = usePermission();
    const user = row.original;

    return (
        <div className="flex justify-end gap-1">
            {can('user-roles.access') && (
                <Button
                    isIcon
                    component={Link}
                    href={`/admin/user-roles/${user.id}`}
                    variant="flat"
                    className="size-7 rounded-full"
                    data-tooltip
                    data-tooltip-content="View"
                >
                    <EyeIcon className="size-4.5 stroke-1" />
                </Button>
            )}
            {can('user-roles.access') && (
                <Button
                    isIcon
                    onClick={() => table.options.meta?.editRow?.(row)}
                    variant="flat"
                    className="size-7 rounded-full"
                    data-tooltip
                    data-tooltip-content="Assign Roles"
                >
                    <ShieldCheckIcon className="size-4.5 stroke-1" />
                </Button>
            )}
        </div>
    );
}

export const columns: ColumnDef<UserWithRoles>[] = [
    {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        cell: NameCell,
    },
    {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
        cell: EmailCell,
    },
    {
        id: 'roles',
        accessorKey: 'roles',
        header: 'Roles',
        cell: RolesCell,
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
