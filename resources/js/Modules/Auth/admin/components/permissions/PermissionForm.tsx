import { PlusIcon } from '@heroicons/react/24/outline';
import { useForm } from '@inertiajs/react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    FormCard,
    FormDialog,
    FormField,
    FormInput,
    FormSelect,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { store, update } from '@/routes/admin/permissions';

import type { Permission } from '../../types/permissions/permission';
import type {
    PermissionCreateFormData,
    GuardOption,
} from '../../types/permissions/permission-form';

/** The add/edit permission form in the admin design's style: its name and guard. */
export function PermissionFields({
    permission,
    guards,
    bare = false,
    onSaved,
}: {
    permission?: Permission | null;
    guards: GuardOption[];
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const isNew = !permission;
    const { data, setData, submit, processing, errors } =
        useForm<PermissionCreateFormData>({
            name: permission?.name ?? '',
            guard_name: permission?.guard_name ?? guards[0]?.value ?? '',
        });

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        submit(isNew ? store() : update(permission.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isNew ? 'Permission added' : 'Permission saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    return (
        <FormCard
            id="permission-form"
            onSubmit={save}
            bare={bare}
            className="space-y-4"
        >
            <FormField id="permission-name" label="Name" error={errors.name}>
                <FormInput
                    id="permission-name"
                    value={data.name}
                    placeholder="e.g. product.view"
                    autoCapitalize="none"
                    autoFocus={isNew}
                    invalid={Boolean(errors.name)}
                    onChange={(e) => setData('name', e.target.value)}
                />
            </FormField>

            <FormField
                id="permission-guard_name"
                label="Guard"
                error={errors.guard_name}
            >
                <FormSelect
                    id="permission-guard_name"
                    value={data.guard_name}
                    invalid={Boolean(errors.guard_name)}
                    onChange={(e) => setData('guard_name', e.target.value)}
                >
                    {guards.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </FormSelect>
            </FormField>

            <SubmitButton processing={processing} className="mt-1">
                Save permission
            </SubmitButton>
        </FormCard>
    );
}

/** "Add permission": the button and the dialog it opens. */
export function PermissionCreateForm({ guards }: { guards: GuardOption[] }) {
    const { can } = usePermission();
    const [open, setOpen] = useState(false);

    if (!can('permission.create')) {
        return null;
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-[#1F5FBF] px-4 text-[16px] font-bold text-white hover:bg-[#184C99]"
            >
                <PlusIcon className="size-5 stroke-2" />
                Add permission
            </button>
            <FormDialog
                open={open}
                onClose={() => setOpen(false)}
                title="Add permission"
            >
                {open && (
                    <PermissionFields
                        guards={guards}
                        bare
                        onSaved={() => setOpen(false)}
                    />
                )}
            </FormDialog>
        </>
    );
}

/** The edit dialog for the permission picked on the list; closed while it is null. */
export function PermissionEditForm({
    permission,
    guards,
    onClose,
}: {
    permission: Permission | null;
    guards: GuardOption[];
    onClose: () => void;
}) {
    return (
        <FormDialog
            open={permission !== null}
            onClose={onClose}
            title="Edit permission"
        >
            {permission && (
                <PermissionFields
                    key={permission.id}
                    permission={permission}
                    guards={guards}
                    bare
                    onSaved={onClose}
                />
            )}
        </FormDialog>
    );
}
