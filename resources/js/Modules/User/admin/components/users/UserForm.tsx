import { useForm } from '@inertiajs/react';
import type React from 'react';
import { toast } from 'sonner';

import {
    FormCard,
    FormField,
    FormInput,
    FormSelect,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { store, update } from '@/routes/users';

import type { UserProfile, UserType } from '../../types/users/user-profile';

const USER_TYPES: { value: UserType; label: string }[] = [
    { value: 'core', label: 'Core' },
    { value: 'customer', label: 'Customer' },
    { value: 'company', label: 'Company' },
    { value: 'vendor', label: 'Vendor' },
];

interface UserFormData {
    name: string;
    email: string;
    user_type: UserType;
    password: string;
}

/**
 * The add/edit user form from the admin design: name, the email the user signs
 * in with, user type and password. Profile details stay as they are.
 */
export function UserForm({
    user,
    bare = false,
    onSaved,
}: {
    user?: UserProfile;
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const isNew = !user;
    const { data, setData, submit, transform, processing, errors } =
        useForm<UserFormData>({
            name: user?.name ?? '',
            email: user?.email ?? '',
            user_type: user?.user_type ?? 'core',
            password: '',
        });

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // The design asks for the password once.
        transform((form) => ({
            ...form,
            password: form.password || undefined,
            password_confirmation: form.password || undefined,
        }));

        submit(isNew ? store() : update(user.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isNew ? 'User added' : 'User saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    return (
        <FormCard
            id="user-form"
            onSubmit={save}
            bare={bare}
            className="space-y-4"
        >
            <FormField id="user-name" label="Name" error={errors.name}>
                <FormInput
                    id="user-name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    invalid={Boolean(errors.name)}
                    autoFocus={isNew}
                />
            </FormField>

            <FormField id="user-email" label="Email" error={errors.email}>
                <FormInput
                    id="user-email"
                    type="email"
                    inputMode="email"
                    autoCapitalize="none"
                    autoComplete="off"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    invalid={Boolean(errors.email)}
                />
            </FormField>

            <FormField
                id="user-type"
                label="User type"
                error={errors.user_type}
            >
                <FormSelect
                    id="user-type"
                    value={data.user_type}
                    onChange={(e) =>
                        setData('user_type', e.target.value as UserType)
                    }
                    invalid={Boolean(errors.user_type)}
                >
                    {USER_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </FormSelect>
            </FormField>

            <FormField
                id="user-password"
                label={
                    isNew
                        ? 'Password'
                        : 'New password (leave empty to keep the old one)'
                }
                error={errors.password}
            >
                <FormInput
                    id="user-password"
                    type="password"
                    autoComplete="new-password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    invalid={Boolean(errors.password)}
                />
            </FormField>

            <SubmitButton processing={processing} className="mt-1">
                Save user
            </SubmitButton>
        </FormCard>
    );
}
