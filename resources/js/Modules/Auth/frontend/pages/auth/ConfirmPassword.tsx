import { LockClosedIcon } from '@heroicons/react/24/outline';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import { Button } from '@/Core/Shared/components/button';
import InputError from '@/Core/Shared/components/input-error';
import PasswordInput from '@/Core/Shared/components/password-input';
import { Spinner } from '@/Core/Shared/components/spinner';
import cms from '@/routes/cms';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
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
            <Head title="Confirm password" />

            <div className="flex min-h-screen">
                {/* Illustration panel */}
                <div className="hidden w-full place-items-center bg-white lg:grid">
                    <div className="w-full max-w-lg p-6">
                        <img
                            src="/dashboard-check.svg"
                            alt=""
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Confirm password panel */}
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
                                    Confirm Your Password
                                </h2>
                                <p className="text-gray-400">
                                    This is a secure area, please confirm your
                                    password to continue
                                </p>
                            </div>
                        </div>

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="mt-10"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="relative">
                                                <LockClosedIcon
                                                    className="pointer-events-none absolute top-1/2 left-3 z-10 size-5 -translate-y-1/2 text-gray-400"
                                                    strokeWidth={1}
                                                />
                                                <PasswordInput
                                                    id="password"
                                                    name="password"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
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
                                    </div>

                                    <Button
                                        type="submit"
                                        className="mt-8 h-10 w-full"
                                        tabIndex={2}
                                        disabled={processing}
                                        data-test="confirm-password-button"
                                    >
                                        {processing && <Spinner />}
                                        Confirm password
                                    </Button>
                                </>
                            )}
                        </Form>
                    </div>

                    <div className="mt-5 mb-3 flex justify-center text-xs text-gray-400">
                        <a href="#">Privacy Notice</a>
                        <div className="mx-2.5 my-0.5 w-px bg-gray-200"></div>
                        <a href="#">Term of service</a>
                    </div>
                </div>
            </div>
        </>
    );
}
