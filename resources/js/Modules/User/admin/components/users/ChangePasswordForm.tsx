import { useForm } from '@inertiajs/react';
import type React from 'react';
import { toast } from 'sonner';

import {
    FormCard,
    FormField,
    FormInput,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { update } from '@/routes/users';

import type { UserProfile } from '../../types/users/user-profile';

/**
 * The design's "Change password" dialog body: the new password twice. The
 * user's name, email and type are sent unchanged alongside it.
 */
export function ChangePasswordForm({
    user,
    onSaved,
}: {
    user: UserProfile;
    onSaved?: () => void;
}) {
    const { data, setData, submit, transform, processing, errors, reset } =
        useForm({
            password: '',
            password_confirmation: '',
        });

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        transform((form) => ({
            ...form,
            name: user.name ?? '',
            email: user.email ?? '',
            user_type: user.user_type ?? 'staff',
        }));

        submit(update(user.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Password changed');
                onSaved?.();
            },
            onError: () => reset(),
        });
    };

    return (
        <FormCard id="password-form" onSubmit={save} bare className="space-y-4">
            <FormField
                id="new-password"
                label="New password"
                error={errors.password}
            >
                <FormInput
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    autoFocus
                    value={data.password}
                    invalid={Boolean(errors.password)}
                    onChange={(e) => setData('password', e.target.value)}
                />
            </FormField>

            <FormField
                id="repeat-password"
                label="Repeat the new password"
                error={errors.password_confirmation}
            >
                <FormInput
                    id="repeat-password"
                    type="password"
                    autoComplete="new-password"
                    value={data.password_confirmation}
                    invalid={Boolean(errors.password_confirmation)}
                    onChange={(e) =>
                        setData('password_confirmation', e.target.value)
                    }
                />
            </FormField>

            <SubmitButton processing={processing} className="mt-1">
                Change password
            </SubmitButton>
        </FormCard>
    );
}
