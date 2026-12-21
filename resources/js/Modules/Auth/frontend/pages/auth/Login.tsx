import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import { Button } from '@/Core/Shared/components/button';
import { Checkbox } from '@/Core/Shared/components/checkbox';
import { Input } from '@/Core/Shared/components/input';
import InputError from '@/Core/Shared/components/input-error';
import { Label } from '@/Core/Shared/components/label';
import { Spinner } from '@/Core/Shared/components/spinner';
import TextLink from '@/Core/Shared/components/text-link';
import { register } from '@/routes';
import cms from '@/routes/cms';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const { configuration } = usePage<{
        configuration?: {
            configuration: {
                logo: string | null;
                restaurant_name: string | null;
            };
        };
    }>().props;
    const site = configuration?.configuration;
    const siteName = site?.restaurant_name ?? undefined;
    const logoSrc = site?.logo ? `/storage/${site.logo}` : undefined;

    return (
        <>
            <Head title="Log in" />

            <div className="flex min-h-screen">
                {/* Illustration panel */}
                <div className="hidden w-full place-items-center bg-white lg:grid">
                    <div className="w-full max-w-5xl p-6">
                        <img
                            src="/images/signin.webp"
                            alt=""
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Sign in panel */}
                <div className="flex w-full flex-col items-center border-gray-150 bg-white lg:max-w-md lg:border-l">
                    <div className="w-full max-w-sm px-5 pt-12 text-center">
                        <Link href={cms.index()} className="inline-block">
                            <ImageWithFallback
                                src={logoSrc}
                                alt={siteName}
                                className="h-20 w-auto"
                            />
                        </Link>
                    </div>
                    <div className="flex w-full max-w-sm grow flex-col justify-center p-5">
                        <div className="text-center">
                            <div>
                                <h2 className="text-2xl font-semibold text-gray-600">
                                    Welcome Back
                                </h2>
                                <p className="text-gray-400">
                                    Please sign in to continue
                                </p>
                            </div>
                        </div>

                        {status && (
                            <div className="mt-6 text-center text-sm font-medium text-green-600">
                                {status}
                            </div>
                        )}

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="mt-16"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="relative">
                                                <EnvelopeIcon
                                                    className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400"
                                                    strokeWidth={1}
                                                />
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="email"
                                                    placeholder="Username"
                                                    className="h-11 rounded-lg border-transparent bg-gray-150 pl-10 text-gray-800 shadow-none placeholder:text-gray-400 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-500/50"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.email}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <div className="relative">
                                                <LockClosedIcon
                                                    className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400"
                                                    strokeWidth={1}
                                                />
                                                <Input
                                                    id="password"
                                                    type="password"
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="current-password"
                                                    placeholder="Password"
                                                    className="h-11 rounded-lg border-transparent bg-gray-150 pl-10 text-gray-800 shadow-none placeholder:text-gray-400 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-500/50"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.password}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between space-x-2">
                                            <div className="flex items-center gap-2">
                                                <Checkbox
                                                    id="remember"
                                                    name="remember"
                                                    tabIndex={3}
                                                    className="cursor-pointer"
                                                />
                                                <Label
                                                    htmlFor="remember"
                                                    className="cursor-pointer text-sm text-gray-600"
                                                >
                                                    Remember me
                                                </Label>
                                            </div>
                                            {canResetPassword && (
                                                <TextLink
                                                    href={request()}
                                                    tabIndex={5}
                                                    className="text-xs text-gray-400 no-underline transition-colors hover:text-gray-800 focus:text-gray-800"
                                                >
                                                    Forgot Password?
                                                </TextLink>
                                            )}
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="mt-10 h-10 w-full cursor-pointer"
                                        tabIndex={4}
                                        disabled={processing}
                                        data-test="login-button"
                                    >
                                        {processing && <Spinner />}
                                        Sign In
                                    </Button>
                                </>
                            )}
                        </Form>

                        {canRegister && (
                            <div className="mt-4 text-center text-xs-plus">
                                <p className="line-clamp-1">
                                    <span className="text-gray-600">
                                        Don&apos;t have an account?
                                    </span>{' '}
                                    <TextLink
                                        href={register()}
                                        className="text-primary-600 no-underline transition-colors hover:text-primary-800"
                                    >
                                        Create account
                                    </TextLink>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
