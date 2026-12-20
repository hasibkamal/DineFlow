import { KeyRound, Lock, LockKeyhole } from 'lucide-react';
import type { ChangeEvent } from 'react';

import type {
    ChangePasswordFormData,
    ChangePasswordFormErrors,
    PasswordRequirement,
} from '../../types/change-password/change-password';

import { PasswordField } from './PasswordField';
import { PasswordRequirements } from './PasswordRequirements';
import { PasswordStrength } from './PasswordStrength';

interface PasswordFormProps {
    data: ChangePasswordFormData;
    errors: ChangePasswordFormErrors;
    requirements: PasswordRequirement[];
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function PasswordForm({
    data,
    errors,
    requirements,
    onChange,
}: PasswordFormProps) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <LockKeyhole className="h-5 w-5" />
                </div>
                <div>
                    <h3 className="text-base leading-none font-semibold text-primary sm:text-lg">
                        Password
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Choose a strong password you don&apos;t use anywhere
                        else.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <PasswordField
                        label="Current Password"
                        id="currentPassword"
                        name="currentPassword"
                        value={data.currentPassword}
                        onChange={onChange}
                        error={errors.currentPassword}
                        icon={<KeyRound className="h-4 w-4" />}
                        autoComplete="current-password"
                        placeholder="Enter current password"
                    />
                </div>
                <PasswordField
                    label="New Password"
                    id="newPassword"
                    name="newPassword"
                    value={data.newPassword}
                    onChange={onChange}
                    error={errors.newPassword}
                    icon={<Lock className="h-4 w-4" />}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                />
                <PasswordField
                    label="Confirm New Password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={data.confirmPassword}
                    onChange={onChange}
                    error={errors.confirmPassword}
                    icon={<Lock className="h-4 w-4" />}
                    autoComplete="new-password"
                    placeholder="Re-enter new password"
                />

                {data.newPassword ? (
                    <div className="sm:col-span-2">
                        <PasswordStrength requirements={requirements} />
                    </div>
                ) : null}

                <div className="sm:col-span-2">
                    <PasswordRequirements requirements={requirements} />
                </div>
            </div>
        </div>
    );
}
