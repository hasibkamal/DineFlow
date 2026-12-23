import { Form, Head, Link } from '@inertiajs/react';

import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

import { AuthCard, PasswordField } from '../../components/AuthCard';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

/** The sign in card from the admin design: logo, email, password (with show/hide) and sign in. */
export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    return (
        <>
            <Head title="Log in" />

            <AuthCard>
                <Form
                    {...store.form()}
                    resetOnSuccess={['password']}
                    noValidate
                >
                    {({ processing, errors }) => (
                        <>
                            <h1>Sign in</h1>

                            {status ? (
                                <p className="ok" role="status">
                                    {status}
                                </p>
                            ) : null}

                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoFocus
                                autoComplete="email"
                                autoCapitalize="none"
                                spellCheck={false}
                            />

                            <label htmlFor="password">Password</label>
                            <PasswordField autoComplete="current-password" />

                            <div className="opts">
                                <label>
                                    <input type="checkbox" name="remember" />
                                    Remember me
                                </label>
                                {canResetPassword ? (
                                    <Link href={request()}>
                                        Forgot password?
                                    </Link>
                                ) : null}
                            </div>

                            {errors.email || errors.password ? (
                                <p className="err" role="alert">
                                    {errors.email ?? errors.password}
                                </p>
                            ) : null}

                            <button
                                type="submit"
                                className="btn go wide"
                                disabled={processing}
                                data-test="login-button"
                            >
                                Sign in
                            </button>
                        </>
                    )}
                </Form>

                {canRegister ? (
                    <p className="alt">
                        Don&apos;t have an account?{' '}
                        <Link href={register()}>Create account</Link>
                    </p>
                ) : null}
            </AuthCard>
        </>
    );
}
