import { Head, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import React, { useState } from 'react';
import { toast } from 'sonner';

import {
    BackLink,
    FormCard,
    FormDialog,
    FormField,
    FormTextarea,
    SubmitButton,
    lineButtonClass,
} from '@/Core/Admin/components/Form';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/users';

import { ChangePasswordForm } from '../../components/users/ChangePasswordForm';
import { UserForm } from '../../components/users/UserForm';
import type { UserProfile } from '../../types/users/user-profile';

type StatusAction = 'activate' | 'deactivate' | 'suspend';

const STATUS_STYLE: Record<string, string> = {
    active: 'bg-[#E3F4EA] text-[#1E8A4C]',
    inactive: 'bg-[#EEF1F4] text-[#58636F]',
    pending: 'bg-[#EEF1F4] text-[#58636F]',
    suspended: 'bg-[#FCE9E7] text-[#C8372D]',
};

const STATUS_LABEL: Record<string, string> = {
    active: 'Active',
    inactive: 'Deactivated',
    pending: 'Pending',
    suspended: 'Suspended',
};

const ACTIONS: Record<
    StatusAction,
    { label: string; pastTense: string; needsReason: boolean; red: boolean }
> = {
    activate: {
        label: 'Activate',
        pastTense: 'activated',
        needsReason: false,
        red: false,
    },
    deactivate: {
        label: 'Deactivate',
        pastTense: 'deactivated',
        needsReason: true,
        red: true,
    },
    suspend: {
        label: 'Suspend',
        pastTense: 'suspended',
        needsReason: true,
        red: true,
    },
};

/** Which status actions apply to a user in each status. */
const AVAILABLE_ACTIONS: Record<string, StatusAction[]> = {
    '': ['activate', 'suspend'],
    pending: ['activate', 'suspend'],
    inactive: ['activate'],
    active: ['deactivate'],
    suspended: ['deactivate'],
};

const titleCase = (value: string): string =>
    value.charAt(0).toUpperCase() + value.slice(1).replaceAll('-', ' ');

function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    return isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

/** One user at a glance, with the actions of the reference design's user row. */
export default function AdminUsersShow({ user }: { user: UserProfile }) {
    const { can } = usePermission();
    const { auth } = usePage().props;
    const [dialog, setDialog] = useState<'edit' | 'password' | null>(null);
    const [action, setAction] = useState<StatusAction | null>(null);
    const [reason, setReason] = useState('');
    const [reasonError, setReasonError] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);

    const name = user.name || `User #${user.user_id}`;
    const roleNames = user.roles.map(titleCase).join(', ');
    const status = user.status ?? '';
    const isSelf = auth.user.id === user.user_id;
    const permitted: Record<StatusAction, boolean> = {
        activate: can('user.activate'),
        deactivate: can('user.deactivate'),
        suspend: can('user.suspend'),
    };
    // Status actions are offered to core admins, and never on their own account.
    const statusActions =
        auth.user.type === 'admin' && !isSelf
            ? (AVAILABLE_ACTIONS[status] ?? []).filter((a) => permitted[a])
            : [];

    const closeAction = () => {
        setAction(null);
        setReason('');
        setReasonError(null);
    };

    const runAction = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!action) {
            return;
        }

        const config = ACTIONS[action];

        if (config.needsReason && !reason.trim()) {
            setReasonError('Write why, so others know later.');

            return;
        }

        setProcessing(true);
        router.post(
            `/admin/users/${user.user_id}/${action}`,
            config.needsReason ? { remarks: reason.trim() } : {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(`User ${config.pastTense}`);
                    closeAction();
                },
                onError: (errors) =>
                    errors.remarks
                        ? setReasonError(errors.remarks)
                        : toast.error(`Failed to ${action} the user`),
                onFinish: () => setProcessing(false),
            },
        );
    };

    const details: [string, string][] = [
        ['Email', user.email ?? '—'],
        ['Phone', user.phone || '—'],
        ['User type', titleCase(user.user_type ?? 'staff')],
        ['Roles', roleNames || '—'],
        ['Last sign-in', formatDate(user.last_login_at)],
        ['Added', formatDate(user.created_at)],
    ];

    return (
        <>
            <Head title={name} />
            <div className="px-(--margin-x) pb-8">
                <BackLink href={index.url()} label="Users" />

                <section className="max-w-[560px] rounded-[14px] border border-[#DADFE5] bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-3.5">
                        {user.photo ? (
                            <img
                                src={user.photo}
                                alt=""
                                className="size-14 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <span
                                aria-hidden="true"
                                className="grid size-14 shrink-0 place-items-center rounded-full bg-[#E8F0FB] text-xl font-extrabold text-[#184C99]"
                            >
                                {name.charAt(0).toUpperCase()}
                            </span>
                        )}
                        <div className="min-w-0 flex-1">
                            <h2 className="truncate text-xl font-extrabold text-[#1B222B]">
                                {name}
                            </h2>
                            <p className="truncate text-sm text-[#58636F]">
                                {roleNames ||
                                    titleCase(user.user_type ?? 'staff')}
                            </p>
                        </div>
                        {status && (
                            <span
                                className={clsx(
                                    'shrink-0 rounded-[7px] px-2 py-0.5 text-sm font-bold',
                                    STATUS_STYLE[status] ??
                                        STATUS_STYLE.inactive,
                                )}
                            >
                                {STATUS_LABEL[status] ?? titleCase(status)}
                            </span>
                        )}
                    </div>

                    <dl className="mt-5 divide-y divide-[#DADFE5] border-y border-[#DADFE5]">
                        {details.map(([term, value]) => (
                            <div
                                key={term}
                                className="flex justify-between gap-4 py-2.5 text-[15px]"
                            >
                                <dt className="shrink-0 text-[#58636F]">
                                    {term}
                                </dt>
                                <dd className="min-w-0 text-right font-semibold break-words text-[#1B222B]">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-5 flex flex-wrap gap-2 [&>*]:flex-1">
                        {can('user.edit') && (
                            <>
                                <button
                                    type="button"
                                    className={lineButtonClass}
                                    onClick={() => setDialog('edit')}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    className={lineButtonClass}
                                    onClick={() => setDialog('password')}
                                >
                                    Change password
                                </button>
                            </>
                        )}
                        {statusActions.map((a) => (
                            <button
                                key={a}
                                type="button"
                                className={clsx(
                                    lineButtonClass,
                                    ACTIONS[a].red && 'text-[#C8372D]',
                                )}
                                onClick={() => setAction(a)}
                            >
                                {ACTIONS[a].label}
                            </button>
                        ))}
                    </div>
                </section>
            </div>

            <FormDialog
                open={dialog === 'edit'}
                onClose={() => setDialog(null)}
                title="Edit user"
            >
                {dialog === 'edit' && (
                    <UserForm
                        user={user}
                        bare
                        onSaved={() => setDialog(null)}
                    />
                )}
            </FormDialog>

            <FormDialog
                open={dialog === 'password'}
                onClose={() => setDialog(null)}
                title="Change password"
                description={name}
            >
                {dialog === 'password' && (
                    <ChangePasswordForm
                        user={user}
                        onSaved={() => setDialog(null)}
                    />
                )}
            </FormDialog>

            <FormDialog
                open={action !== null}
                onClose={closeAction}
                title={action ? `${ACTIONS[action].label} ${name}?` : ''}
                description={
                    action === 'activate'
                        ? 'They can sign in again.'
                        : 'They can no longer sign in.'
                }
            >
                {action && (
                    <FormCard onSubmit={runAction} bare className="space-y-4">
                        {ACTIONS[action].needsReason && (
                            <FormField
                                id="status-reason"
                                label="Reason"
                                error={reasonError}
                            >
                                <FormTextarea
                                    id="status-reason"
                                    autoFocus
                                    value={reason}
                                    invalid={Boolean(reasonError)}
                                    onChange={(e) => {
                                        setReason(e.target.value);
                                        setReasonError(null);
                                    }}
                                />
                            </FormField>
                        )}
                        <SubmitButton
                            processing={processing}
                            className={clsx(
                                'mt-1',
                                ACTIONS[action].red &&
                                    'bg-[#C8372D] hover:bg-[#A82E25]',
                            )}
                        >
                            {ACTIONS[action].label}
                        </SubmitButton>
                    </FormCard>
                )}
            </FormDialog>
        </>
    );
}

AdminUsersShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
