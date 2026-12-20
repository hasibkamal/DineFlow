import { Form, Head } from '@inertiajs/react';
// import { ShieldCheck } from 'lucide-react';
import { useRef } from 'react';
// import { useEffect, useRef, useState } from 'react';
import SecurityController from '@/actions/App/Modules/Auth/Controllers/Admin/SecurityController';
import {
    FormField,
    FormSection,
    SubmitButton,
    formInputClass,
} from '@/Core/Admin/components/Form';
// import Heading from '@/Core/Shared/components/heading';
import PasswordInput from '@/Core/Shared/components/password-input';
// import TwoFactorRecoveryCodes from '@/Core/Shared/components/two-factor-recovery-codes';
// import TwoFactorSetupModal from '@/Core/Shared/components/two-factor-setup-modal';
// import { useTwoFactorAuth } from '@/Core/Shared/composables/useTwoFactorAuth';
import { edit } from '@/routes/security';
// import { disable, enable } from '@/routes/two-factor';

// type Props = {
//     canManageTwoFactor?: boolean;
//     requiresConfirmation?: boolean;
//     twoFactorEnabled?: boolean;
// };

const passwordClass = `${formInputClass} pr-12`;

export default function AdminSecurityEdit() {
    // export default function AdminSecurityEdit({
    //     canManageTwoFactor = false,
    //     requiresConfirmation = false,
    //     twoFactorEnabled = false,
    // }: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    // const {
    //     qrCodeSvg,
    //     hasSetupData,
    //     manualSetupKey,
    //     clearSetupData,
    //     clearTwoFactorAuthData,
    //     fetchSetupData,
    //     recoveryCodesList,
    //     fetchRecoveryCodes,
    //     errors,
    // } = useTwoFactorAuth();
    // const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    // const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    // useEffect(() => {
    //     if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
    //         clearTwoFactorAuthData();
    //     }

    //     prevTwoFactorEnabled.current = twoFactorEnabled;
    // }, [twoFactorEnabled, clearTwoFactorAuthData]);

    return (
        <>
            <Head title="Security" />

            <div className="grid max-w-[560px] gap-4 px-(--margin-x) pb-8">
                <Form
                    {...SecurityController.update.form()}
                    options={{ preserveScroll: true }}
                    resetOnError={[
                        'password',
                        'password_confirmation',
                        'current_password',
                    ]}
                    resetOnSuccess
                    onError={(errors) => {
                        if (errors.password) {
                            passwordInput.current?.focus();
                        }

                        if (errors.current_password) {
                            currentPasswordInput.current?.focus();
                        }
                    }}
                    className="rounded-[14px] border border-[#DADFE5] bg-white p-5 sm:p-6"
                >
                    {({ errors, processing }) => (
                        <>
                            <FormSection
                                title="Change password"
                                description="Use a long password that you do not use anywhere else"
                            >
                                <FormField
                                    id="current_password"
                                    label="Current password"
                                    error={errors.current_password}
                                >
                                    <PasswordInput
                                        id="current_password"
                                        ref={currentPasswordInput}
                                        name="current_password"
                                        autoComplete="current-password"
                                        aria-invalid={
                                            Boolean(errors.current_password) ||
                                            undefined
                                        }
                                        className={passwordClass}
                                    />
                                </FormField>
                                <FormField
                                    id="password"
                                    label="New password"
                                    error={errors.password}
                                >
                                    <PasswordInput
                                        id="password"
                                        ref={passwordInput}
                                        name="password"
                                        autoComplete="new-password"
                                        aria-invalid={
                                            Boolean(errors.password) ||
                                            undefined
                                        }
                                        className={passwordClass}
                                    />
                                </FormField>
                                <FormField
                                    id="password_confirmation"
                                    label="Repeat the new password"
                                    error={errors.password_confirmation}
                                >
                                    <PasswordInput
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        autoComplete="new-password"
                                        aria-invalid={
                                            Boolean(
                                                errors.password_confirmation,
                                            ) || undefined
                                        }
                                        className={passwordClass}
                                    />
                                </FormField>
                            </FormSection>

                            <SubmitButton processing={processing}>
                                <span data-test="update-password-button">
                                    Change password
                                </span>
                            </SubmitButton>
                        </>
                    )}
                </Form>

                {/* Two-factor authentication is disabled for now.
                        {canManageTwoFactor && (
                            <div className="space-y-6">
                                <Heading
                                    variant="small"
                                    title="Two-factor authentication"
                                    description="Manage your two-factor authentication settings"
                                />
                                {twoFactorEnabled ? (
                                    <div className="flex flex-col items-start justify-start space-y-4">
                                        <p className="text-sm text-muted-foreground">
                                            You will be prompted for a secure,
                                            random pin during login, which you
                                            can retrieve from the TOTP-supported
                                            application on your phone.
                                        </p>

                                        <div className="relative inline">
                                            <Form {...disable.form()}>
                                                {({ processing }) => (
                                                    <Button
                                                        variant="destructive"
                                                        type="submit"
                                                        disabled={processing}
                                                    >
                                                        Disable 2FA
                                                    </Button>
                                                )}
                                            </Form>
                                        </div>

                                        <TwoFactorRecoveryCodes
                                            recoveryCodesList={
                                                recoveryCodesList
                                            }
                                            fetchRecoveryCodes={
                                                fetchRecoveryCodes
                                            }
                                            errors={errors}
                                        />
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-start justify-start space-y-4">
                                        <p className="text-sm text-muted-foreground">
                                            When you enable two-factor
                                            authentication, you will be prompted
                                            for a secure pin during login. This
                                            pin can be retrieved from a
                                            TOTP-supported application on your
                                            phone.
                                        </p>

                                        <div>
                                            {hasSetupData ? (
                                                <Button
                                                    onClick={() =>
                                                        setShowSetupModal(true)
                                                    }
                                                >
                                                    <ShieldCheck />
                                                    Continue setup
                                                </Button>
                                            ) : (
                                                <Form
                                                    {...enable.form()}
                                                    onSuccess={() =>
                                                        setShowSetupModal(true)
                                                    }
                                                >
                                                    {({ processing }) => (
                                                        <Button
                                                            type="submit"
                                                            disabled={
                                                                processing
                                                            }
                                                        >
                                                            Enable 2FA
                                                        </Button>
                                                    )}
                                                </Form>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <TwoFactorSetupModal
                                    isOpen={showSetupModal}
                                    onClose={() => setShowSetupModal(false)}
                                    requiresConfirmation={requiresConfirmation}
                                    twoFactorEnabled={twoFactorEnabled}
                                    qrCodeSvg={qrCodeSvg}
                                    manualSetupKey={manualSetupKey}
                                    clearSetupData={clearSetupData}
                                    fetchSetupData={fetchSetupData}
                                    errors={errors}
                                />
                            </div>
                        )}
                        */}
            </div>
        </>
    );
}

AdminSecurityEdit.layout = {
    breadcrumbs: [
        {
            title: 'Security settings',
            href: edit(),
        },
    ],
};
