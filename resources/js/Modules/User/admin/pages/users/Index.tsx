import { Head, Link, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { PaginationSection } from '@/Core/Admin/components';
import { FormDialog } from '@/Core/Admin/components/Form';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { activate, deactivate, index, show } from '@/routes/users';

import { ChangePasswordForm } from '../../components/users/ChangePasswordForm';
import { roleLabel, UserForm } from '../../components/users/UserForm';
import type {
    UserProfile,
    UserProfileFilters,
    UserProfilePaginated,
} from '../../types/users/user-profile';

interface AdminUsersIndexProps {
    users: UserProfilePaginated;
    filters?: UserProfileFilters;
}

type Dialog =
    | { type: 'user'; user: UserProfile | null }
    | { type: 'password'; user: UserProfile }
    | { type: 'deactivate'; user: UserProfile };

/** The users list from the admin design: everyone who signs in, with edit, password and activation. */
export default function AdminUsersIndex({ users }: AdminUsersIndexProps) {
    const { can } = usePermission();
    const me = usePage<{ auth?: { user?: { id?: number } } }>().props.auth?.user
        ?.id;
    const [dialog, setDialog] = useState<Dialog | null>(null);
    const [busy, setBusy] = useState(false);
    const close = () => setDialog(null);

    const setActive = (user: UserProfile, active: boolean) => {
        setBusy(true);
        router.post(
            active ? activate.url(user.user_id) : deactivate.url(user.user_id),
            active ? {} : { remarks: 'Deactivated from the users list' },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        active
                            ? `${user.name} can sign in again`
                            : `${user.name} can no longer sign in`,
                    );
                    close();
                },
                onError: () => toast.error('That did not work. Try again.'),
                onFinish: () => setBusy(false),
            },
        );
    };

    const goTo = (page: number, perPage = users.per_page) =>
        router.get(
            index.url(),
            { page, per_page: perPage },
            { preserveScroll: true, preserveState: true },
        );

    return (
        <>
            <Head title="Users" />
            <div className="od narrow transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <div className="fl">
                    <p className="hint">
                        Passwords are stored safely and never shown. Set a new
                        one if someone forgets theirs
                    </p>
                    {can('user.create') ? (
                        <button
                            type="button"
                            className="btn main push"
                            onClick={() =>
                                setDialog({ type: 'user', user: null })
                            }
                        >
                            <NavIcon name="plus" className="ic" />
                            Add user
                        </button>
                    ) : null}
                </div>

                {users.data.length === 0 ? (
                    <div className="card none">
                        <b>No users yet</b>
                        <span>Add the people who sign in here.</span>
                    </div>
                ) : (
                    <ul className="card rows us">
                        {users.data.map((user) => {
                            const active = user.status === 'active';

                            return (
                                <li
                                    key={user.id}
                                    className={clsx(!active && 'off')}
                                >
                                    <span className="av">
                                        {(user.name ?? '?')
                                            .charAt(0)
                                            .toUpperCase()}
                                    </span>
                                    <Link
                                        href={show.url(user.id)}
                                        className="rn"
                                    >
                                        <b>{user.name}</b>
                                        <small>
                                            {roleLabel(
                                                user.roles,
                                                user.user_type,
                                            )}
                                            , {user.email}
                                        </small>
                                    </Link>
                                    <span
                                        className={clsx(
                                            'st',
                                            active ? 'st-ok' : 'st-no',
                                        )}
                                    >
                                        {active ? 'Active' : 'Deactivated'}
                                    </span>
                                    <span className="ua">
                                        {can('user.edit') ? (
                                            <>
                                                <button
                                                    type="button"
                                                    className="btn line sm"
                                                    onClick={() =>
                                                        setDialog({
                                                            type: 'user',
                                                            user,
                                                        })
                                                    }
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn line sm"
                                                    onClick={() =>
                                                        setDialog({
                                                            type: 'password',
                                                            user,
                                                        })
                                                    }
                                                >
                                                    Change password
                                                </button>
                                            </>
                                        ) : null}
                                        {user.user_id !== me &&
                                        active &&
                                        can('user.deactivate') ? (
                                            <button
                                                type="button"
                                                className="btn line sm red"
                                                onClick={() =>
                                                    setDialog({
                                                        type: 'deactivate',
                                                        user,
                                                    })
                                                }
                                            >
                                                Deactivate
                                            </button>
                                        ) : null}
                                        {!active && can('user.activate') ? (
                                            <button
                                                type="button"
                                                className="btn line sm"
                                                disabled={busy}
                                                onClick={() =>
                                                    setActive(user, true)
                                                }
                                            >
                                                Activate
                                            </button>
                                        ) : null}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {users.last_page > 1 ? (
                    <div className="pt-4">
                        <PaginationSection
                            meta={{
                                current_page: users.current_page,
                                last_page: users.last_page,
                                per_page: users.per_page,
                                total: users.total,
                                from: users.from,
                                to: users.to,
                            }}
                            onPageChange={(page) => goTo(page)}
                            onPerPageChange={(perPage) => goTo(1, perPage)}
                        />
                    </div>
                ) : null}
            </div>

            <FormDialog
                open={dialog?.type === 'user'}
                onClose={close}
                title={
                    dialog?.type === 'user' && dialog.user
                        ? 'Edit user'
                        : 'Add user'
                }
            >
                {dialog?.type === 'user' ? (
                    <UserForm
                        key={dialog.user?.id ?? 'new'}
                        user={dialog.user ?? undefined}
                        bare
                        onSaved={close}
                    />
                ) : null}
            </FormDialog>

            <FormDialog
                open={dialog?.type === 'password'}
                onClose={close}
                title="Change password"
                description={dialog?.user?.name ?? undefined}
            >
                {dialog?.type === 'password' ? (
                    <ChangePasswordForm user={dialog.user} onSaved={close} />
                ) : null}
            </FormDialog>

            <FormDialog
                open={dialog?.type === 'deactivate'}
                onClose={close}
                title={`Deactivate ${dialog?.user?.name ?? ''}?`}
                description="They can no longer sign in or confirm orders. You can activate them again at any time."
            >
                {dialog?.type === 'deactivate' ? (
                    <div className="od">
                        <div className="two">
                            <button
                                type="button"
                                className="btn line"
                                onClick={close}
                            >
                                Go back
                            </button>
                            <button
                                type="button"
                                className="btn danger"
                                disabled={busy}
                                onClick={() => setActive(dialog.user, false)}
                            >
                                Deactivate
                            </button>
                        </div>
                    </div>
                ) : null}
            </FormDialog>
        </>
    );
}

AdminUsersIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
