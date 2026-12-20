import { useForm } from '@inertiajs/react';
import type React from 'react';
import { useMemo } from 'react';
import { toast } from 'sonner';

import {
    FieldError,
    FormCard,
    FormDialog,
    FormSwitch,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { update } from '@/routes/admin/user-roles';

import type { Role, UserWithRoles } from '../../types/user-roles/user';

/**
 * The roles a user holds, as on/off rows in the admin design's style. Only
 * roles of the user's own type are offered: a role cannot cross types.
 */
export function UserRoleFields({
    user,
    roles,
    bare = false,
    onSaved,
}: {
    user: UserWithRoles;
    roles: Role[];
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const { data, setData, submit, processing, errors } = useForm<{
        roles: string[];
    }>({
        roles: user.roles.map((role) => role.name),
    });

    const ownTypeRoles = useMemo(
        () => roles.filter((role) => role.type === user.type),
        [roles, user.type],
    );

    const toggleRole = (roleName: string, checked: boolean) =>
        setData(
            'roles',
            checked
                ? [...data.roles, roleName]
                : data.roles.filter((name) => name !== roleName),
        );

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        submit(update(user.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Roles saved');
                onSaved?.();
            },
            onError: () => toast.error('Failed to save roles'),
        });
    };

    return (
        <FormCard id="user-role-form" onSubmit={save} bare={bare}>
            {ownTypeRoles.length > 0 ? (
                <ul className="divide-y divide-[#DADFE5] border-y border-[#DADFE5]">
                    {ownTypeRoles.map((role) => (
                        <li key={role.id}>
                            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-1.5 text-[16px] font-semibold text-[#1B222B]">
                                {role.name}
                                <FormSwitch
                                    checked={data.roles.includes(role.name)}
                                    onChange={(e) =>
                                        toggleRole(role.name, e.target.checked)
                                    }
                                />
                            </label>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-[15px] text-[#58636F]">
                    There are no roles for {user.type} users yet.
                </p>
            )}
            <FieldError message={errors.roles} />

            <SubmitButton processing={processing}>Save roles</SubmitButton>
        </FormCard>
    );
}

/** The roles dialog for the user picked on the list; closed while it is null. */
export function UserRoleEditForm({
    user,
    roles,
    onClose,
}: {
    user: UserWithRoles | null;
    roles: Role[];
    onClose: () => void;
}) {
    return (
        <FormDialog
            open={user !== null}
            onClose={onClose}
            title="Roles"
            description={user ? `${user.name} · ${user.email}` : undefined}
        >
            {user && (
                <UserRoleFields
                    key={user.id}
                    user={user}
                    roles={roles}
                    bare
                    onSaved={onClose}
                />
            )}
        </FormDialog>
    );
}
