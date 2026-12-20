import { Link } from '@inertiajs/react';
import type { Row, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { useState } from 'react';

import { ConfirmModal, Highlight } from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { ensureString } from '@/Core/Admin/utils/misc';

import type { UserProfile } from '../../types/users/user-profile';

const STATUS_STYLE: Record<string, string> = {
    active: 'bg-[#E3F4EA] text-[#1E8A4C]',
    inactive: 'bg-[#EEF1F4] text-[#58636F]',
    suspended: 'bg-[#FCE9E7] text-[#C8372D]',
};

const rowButton =
    'inline-flex min-h-10 items-center rounded-[9px] border border-[#DADFE5] bg-white px-3 text-[15px] font-bold whitespace-nowrap text-[#1B222B] hover:bg-[#F4F6F8]';

const label = (value: string): string =>
    value.charAt(0).toUpperCase() + value.slice(1).replaceAll('-', ' ');

function UserRow({
    row,
    table,
    onEdit,
}: {
    row: Row<UserProfile>;
    table: Table<UserProfile>;
    onEdit: (user: UserProfile) => void;
}) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const { can } = usePermission();
    const user = row.original;
    const query = ensureString(table.getState().globalFilter);
    const name = user.name ?? '-';
    const status = user.status ?? null;
    const muted = status !== null && status !== 'active';
    const details = [
        user.roles.length > 0 ? user.roles.map(label).join(', ') : null,
        user.email,
    ]
        .filter(Boolean)
        .join(', ');

    const handleDelete = () => {
        setDeleting(true);
        table.options.meta?.deleteRow?.(row, {
            onFinish: () => {
                setDeleting(false);
                setDeleteModalOpen(false);
            },
        });
    };

    return (
        <li className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
            {user.photo ? (
                <img
                    src={user.photo}
                    alt=""
                    className={clsx(
                        'size-10 shrink-0 rounded-full object-cover',
                        muted && 'opacity-50',
                    )}
                />
            ) : (
                <span
                    className={clsx(
                        'grid size-10 shrink-0 place-items-center rounded-full bg-[#E8F0FB] font-bold text-[#184C99]',
                        muted && 'opacity-50',
                    )}
                    aria-hidden="true"
                >
                    {name.charAt(0).toUpperCase()}
                </span>
            )}
            <Link
                href={`/admin/users/${user.id}`}
                className={clsx(
                    'mr-auto min-w-0 leading-tight',
                    muted && 'opacity-60',
                )}
            >
                <b className="block font-bold text-[#1B222B] hover:underline">
                    <Highlight query={[query]}>{name}</Highlight>
                </b>
                <small className="block truncate text-sm text-[#58636F]">
                    <Highlight query={[query]}>{details}</Highlight>
                </small>
            </Link>

            {status && (
                <span
                    className={clsx(
                        'rounded-[7px] px-2 py-0.5 text-sm font-bold',
                        STATUS_STYLE[status] ?? STATUS_STYLE.inactive,
                    )}
                >
                    {label(status)}
                </span>
            )}
            {can('user.view') && (
                <Link href={`/admin/users/${user.id}`} className={rowButton}>
                    View
                </Link>
            )}
            {can('user.edit') && (
                <button
                    type="button"
                    className={rowButton}
                    onClick={() => onEdit(user)}
                >
                    Edit
                </button>
            )}
            {can('user.delete') && (
                <button
                    type="button"
                    className={clsx(rowButton, 'text-[#C8372D]')}
                    onClick={() => setDeleteModalOpen(true)}
                >
                    Delete
                </button>
            )}

            <ConfirmModal
                show={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onOk={handleDelete}
                confirmLoading={deleting}
                messages={{
                    pending: {
                        title: 'Delete User',
                        description: `Are you sure you want to delete ${name}? This action cannot be undone.`,
                    },
                }}
            />
        </li>
    );
}

/** The users list from the admin design: one row per user with status and actions. */
export function UserList({
    table,
    rows,
    onEdit,
}: {
    table: Table<UserProfile>;
    rows: Row<UserProfile>[];
    onEdit: (user: UserProfile) => void;
}) {
    return (
        <ul className="divide-y divide-[#DADFE5]">
            {rows.map((row) => (
                <UserRow key={row.id} row={row} table={table} onEdit={onEdit} />
            ))}
        </ul>
    );
}
