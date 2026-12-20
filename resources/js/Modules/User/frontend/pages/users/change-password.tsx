import { Head, useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { useMemo } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { toast } from 'sonner';

import { Sidebar } from '@/Core/Frontend/components/Sidebar';
import { Button } from '@/Core/Shared/components/button';

import { PasswordForm } from '../../components/change-password/PasswordForm';

import type {
    ChangePasswordFormData,
    ChangePasswordFormErrors,
} from '../../types/change-password/change-password';

interface PasswordPayload {
    current_password: string;
    password: string;
    password_confirmation: string;
}

const FIELD_TO_KEY: Record<
    keyof ChangePasswordFormData,
    keyof PasswordPayload
> = {
    currentPassword: 'current_password',
    newPassword: 'password',
    confirmPassword: 'password_confirmation',
};

const PASSWORD_RULES: {
    id: string;
    label: string;
    test: (value: string) => boolean;
}[] = [
    {
        id: 'length',
        label: 'At least 8 characters',
        test: (value) => value.length >= 8,
    },
    {
        id: 'uppercase',
        label: 'One uppercase letter',
        test: (value) => /[A-Z]/.test(value),
    },
    {
        id: 'lowercase',
        label: 'One lowercase letter',
        test: (value) => /[a-z]/.test(value),
    },
    {
        id: 'number',
        label: 'One number',
        test: (value) => /\d/.test(value),
    },
    {
        id: 'special',
        label: 'One special character',
        test: (value) => /[^A-Za-z0-9]/.test(value),
    },
];

export default function ChangePassword() {
    const { data, setData, put, processing, errors, reset, clearErrors } =
        useForm<PasswordPayload>({
            current_password: '',
            password: '',
            password_confirmation: '',
        });

    const requirements = useMemo(
        () =>
            PASSWORD_RULES.map((rule) => ({
                id: rule.id,
                label: rule.label,
                isMet: rule.test(data.password),
            })),
        [data.password],
    );

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const key =
            FIELD_TO_KEY[event.target.name as keyof ChangePasswordFormData];
        setData(key, event.target.value);
        clearErrors(key);
    };

    const handleReset = () => {
        reset();
        clearErrors();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        put('/change-password', {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    const formData: ChangePasswordFormData = {
        currentPassword: data.current_password,
        newPassword: data.password,
        confirmPassword: data.password_confirmation,
    };

    const formErrors: ChangePasswordFormErrors = {
        currentPassword: errors.current_password,
        newPassword: errors.password,
    };

    return (
        <>
            <Head title="Change Password" />
            <div className="min-h-screen bg-white">
                <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-10 lg:py-10">
                    <div className="flex w-full flex-col gap-6 lg:flex-row lg:gap-0">
                        <div className="w-full shrink-0 lg:mr-10 lg:w-80">
                            <Sidebar />
                        </div>
                        <div className="w-full overflow-hidden">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Header */}
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <KeyRound className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-lg leading-none font-semibold text-foreground sm:text-xl">
                                                Change Password
                                            </h2>
                                            <p className="mt-1.5 text-sm text-muted-foreground">
                                                Keep your account secure with a
                                                new password.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleReset}
                                            className="group cursor-pointer border-border/60 bg-card text-muted-foreground shadow-sm transition-colors hover:border-destructive/30 hover:bg-card hover:text-destructive"
                                        >
                                            <X className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="cursor-pointer"
                                            disabled={processing}
                                        >
                                            <ShieldCheck className="h-4 w-4" />
                                            {processing
                                                ? 'Updating...'
                                                : 'Update Password'}
                                        </Button>
                                    </div>
                                </div>

                                <PasswordForm
                                    data={formData}
                                    errors={formErrors}
                                    requirements={requirements}
                                    onChange={handleChange}
                                />
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
