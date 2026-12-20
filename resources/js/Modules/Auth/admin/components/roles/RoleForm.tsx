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
import { store, update } from '@/routes/admin/roles';

import type { Role } from '../../types/roles/role';
import type {
    RoleCreateFormData,
    TypeOption,
} from '../../types/roles/role-form';

/** The add/edit role form in the admin design's style: its name and type. */
export function RoleFields({
    role,
    types,
    bare = false,
    onSaved,
}: {
    role?: Role | null;
    types: TypeOption[];
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const isNew = !role;
    const { data, setData, submit, processing, errors } =
        useForm<RoleCreateFormData>({
            name: role?.name ?? '',
            type: role?.type ?? types[0]?.value ?? '',
        });

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        submit(isNew ? store() : update(role.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isNew ? 'Role added' : 'Role saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    return (
        <FormCard
            id="role-form"
            onSubmit={save}
            bare={bare}
            className="space-y-4"
        >
            <FormField id="role-name" label="Name" error={errors.name}>
                <FormInput
                    id="role-name"
                    value={data.name}
                    placeholder="e.g. Kitchen staff"
                    autoCapitalize="none"
                    autoFocus={isNew}
                    invalid={Boolean(errors.name)}
                    onChange={(e) => setData('name', e.target.value)}
                />
            </FormField>

            <FormField id="role-type" label="Type" error={errors.type}>
                <FormSelect
                    id="role-type"
                    value={data.type}
                    invalid={Boolean(errors.type)}
                    onChange={(e) => setData('type', e.target.value)}
                >
                    {types.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </FormSelect>
            </FormField>

            <SubmitButton processing={processing} className="mt-1">
                Save role
            </SubmitButton>
        </FormCard>
    );
}

/** "Add role": the button and the dialog it opens. */
export function RoleCreateForm({ types }: { types: TypeOption[] }) {
    const { can } = usePermission();
    const [open, setOpen] = useState(false);

    if (!can('role.create')) {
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
                Add role
            </button>
            <FormDialog
                open={open}
                onClose={() => setOpen(false)}
                title="Add role"
            >
                {open && (
                    <RoleFields
                        types={types}
                        bare
                        onSaved={() => setOpen(false)}
                    />
                )}
            </FormDialog>
        </>
    );
}

/** The edit dialog for the role picked on the list; closed while it is null. */
export function RoleEditForm({
    role,
    types,
    onClose,
}: {
    role: Role | null;
    types: TypeOption[];
    onClose: () => void;
}) {
    return (
        <FormDialog open={role !== null} onClose={onClose} title="Edit role">
            {role && (
                <RoleFields
                    key={role.id}
                    role={role}
                    types={types}
                    bare
                    onSaved={onClose}
                />
            )}
        </FormDialog>
    );
}
