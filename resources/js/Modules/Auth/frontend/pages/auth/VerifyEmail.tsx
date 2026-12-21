import {
    ArrowRightStartOnRectangleIcon,
    CheckCircleIcon,
    EnvelopeOpenIcon,
} from '@heroicons/react/24/outline';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import { Button } from '@/Core/Shared/components/button';
import { Spinner } from '@/Core/Shared/components/spinner';
import { logout } from '@/routes';
import cms from '@/routes/cms';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    const { configuration, auth } = usePage<{
        configuration?: {
            configuration: {
                logo: string | null;
                restaurant_name: string | null;
            };
        };
        auth: { user: { email: string } | null };
    }>().props;
    const site = configuration?.configuration;
    const siteName = site?.restaurant_name ?? undefined;
    const logoSrc = site?.logo ? `/storage/${site.logo}` : undefined;

    return (
        <>
            <Head title="Verify email" />

            <div className="flex min-h-screen">
                {/* Illustration panel */}
                <div className="hidden w-full place-items-center bg-white lg:grid">
                    <div className="w-full max-w-lg p-6">
                        <img
                            src="/dashboard-meet.svg"
                            alt=""
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Verify email panel */}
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
                        <div className="flex flex-col items-center text-center">
                            <div className="grid size-16 place-items-center rounded-full bg-primary-500/10 ring-8 ring-primary-500/5">
                                <EnvelopeOpenIcon
                                    className="size-8 text-primary-600"
                                    strokeWidth={1.5}
                                />
                            </div>
                            <h2 className="mt-6 text-2xl font-semibold text-gray-600">
                                Verify your email
                            </h2>
                            <p className="mt-1 text-gray-400">
                                We've sent a verification link to
                            </p>
                            {auth.user?.email && (
                                <p className="mt-1 max-w-full truncate font-medium text-gray-800">
                                    {auth.user.email}
                                </p>
                            )}
                        </div>

                        {status === 'verification-link-sent' && (
                            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                                <CheckCircleIcon className="mt-px size-5 shrink-0" />
                                <p>
                                    A new verification link has been sent to
                                    your email address.
                                </p>
                            </div>
                        )}

                        <ol className="mt-8 space-y-3 rounded-lg bg-gray-150 p-4 text-sm text-gray-600">
                            {[
                                'Open the email we just sent you.',
                                'Click the "Verify Email Address" button.',
                                "Your account is verified and you're good to go.",
                            ].map((step, index) => (
                                <li
                                    key={step}
                                    className="flex items-center gap-3"
                                >
                                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-xs font-semibold text-primary-600 shadow-xs">
                                        {index + 1}
                                    </span>
                                    {step}
                                </li>
                            ))}
                        </ol>

                        <Form {...send.form()} className="mt-8">
                            {({ processing }) => (
                                <Button
                                    type="submit"
                                    className="h-10 w-full"
                                    disabled={processing}
                                    data-test="resend-verification-email-button"
                                >
                                    {processing && <Spinner />}
                                    Resend verification email
                                </Button>
                            )}
                        </Form>

                        <p className="mt-3 text-center text-xs text-gray-400">
                            Can't find it? Check your spam or promotions folder.
                        </p>

                        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs-plus">
                            <span className="text-gray-600">
                                Wrong account?
                            </span>
                            <Link
                                href={logout()}
                                as="button"
                                className="inline-flex cursor-pointer items-center gap-1 text-primary-600 transition-colors hover:text-primary-800"
                            >
                                <ArrowRightStartOnRectangleIcon className="size-4" />
                                Log out
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
