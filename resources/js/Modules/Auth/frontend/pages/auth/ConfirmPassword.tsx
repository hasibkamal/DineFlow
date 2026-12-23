import { Form, Head } from '@inertiajs/react';

import { store } from '@/routes/password/confirm';

import { AuthCard, PasswordField } from '../../components/AuthCard';

/** Asks for the password again before a secure area, such as the security settings. */
export default function ConfirmPassword() {
    return (
        <>
            <Head title="Confirm password" />

            <AuthCard>
                <Form
                    {...store.form()}
                    resetOnSuccess={['password']}
                    noValidate
                >
                    {({ processing, errors }) => (
                        <>
                            <h1>Confirm your password</h1>
                            <p className="sub">
                                This is a secure area. Enter your password to
                                continue.
                            </p>

                            <label htmlFor="password">Password</label>
                            <PasswordField
                                autoComplete="current-password"
                                autoFocus
                            />

                            {errors.password ? (
                                <p className="err" role="alert">
                                    {errors.password}
                                </p>
                            ) : null}

                            <button
                                type="submit"
                                className="btn go wide"
                                disabled={processing}
                                data-test="confirm-password-button"
                            >
                                Confirm
                            </button>
                        </>
                    )}
                </Form>
            </AuthCard>
        </>
    );
}
