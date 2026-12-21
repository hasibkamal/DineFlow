import {
    EnvelopeIcon,
    LockClosedIcon,
    PhoneIcon,
    UserIcon,
} from '@heroicons/react/24/outline';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import { Button } from '@/Core/Shared/components/button';
import { Checkbox } from '@/Core/Shared/components/checkbox';
import { Input } from '@/Core/Shared/components/input';
import InputError from '@/Core/Shared/components/input-error';
import { Label } from '@/Core/Shared/components/label';
import { NumberInput } from '@/Core/Shared/components/number-input';
import { Spinner } from '@/Core/Shared/components/spinner';
import TextLink from '@/Core/Shared/components/text-link';
import { login } from '@/routes';
import cms from '@/routes/cms';
import { store } from '@/routes/register';

export default function Register() {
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
            <Head title="Register" />

            <div className="flex min-h-screen">
                {/* Illustration panel */}
                <div className="hidden w-full place-items-center bg-white lg:grid">
                    <div className="w-full max-w-5xl p-6">
                        <img
                            src="/images/signup.webp"
                            alt=""
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Sign up panel */}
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
                                    Welcome To IndustryBazar
                                </h2>
                                <p className="text-gray-400">
                                    Please sign up to continue
                                </p>
                            </div>
                        </div>

                        <Form
                            {...store.form()}
                            resetOnSuccess={[
                                'password',
                                'password_confirmation',
                            ]}
                            disableWhileProcessing
                            className="mt-10"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="relative">
                                                <UserIcon
                                                    className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400"
                                                    strokeWidth={1}
                                                />
                                                <Input
                                                    id="name"
                                                    type="text"
                                                    name="name"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="name"
                                                    placeholder="Name"
                                                    className="h-11 rounded-lg border-transparent bg-gray-150 pl-10 text-gray-800 shadow-none placeholder:text-gray-400 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-500/50"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.name}
                                                className="mt-1"
                                            />
                                        </div>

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
                                                    tabIndex={2}
                                                    autoComplete="email"
                                                    placeholder="Email"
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
                                                <PhoneIcon
                                                    className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400"
                                                    strokeWidth={1}
                                                />
                                                <NumberInput
                                                    id="phone"
                                                    mode="phone"
                                                    name="phone"
                                                    required
                                                    tabIndex={3}
                                                    autoComplete="tel"
                                                    placeholder="Phone"
                                                    className="h-11 rounded-lg border-transparent bg-gray-150 pl-10 text-gray-800 shadow-none placeholder:text-gray-400 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-500/50"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.phone}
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
                                                    tabIndex={4}
                                                    autoComplete="new-password"
                                                    placeholder="Password"
                                                    className="h-11 rounded-lg border-transparent bg-gray-150 pl-10 text-gray-800 shadow-none placeholder:text-gray-400 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-500/50"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.password}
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
                                                    id="password_confirmation"
                                                    type="password"
                                                    name="password_confirmation"
                                                    required
                                                    tabIndex={5}
                                                    autoComplete="new-password"
                                                    placeholder="Repeat Password"
                                                    className="h-11 rounded-lg border-transparent bg-gray-150 pl-10 text-gray-800 shadow-none placeholder:text-gray-400 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-500/50"
                                                />
                                            </div>
                                            <InputError
                                                message={
                                                    errors.password_confirmation
                                                }
                                                className="mt-1"
                                            />
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="agree"
                                                tabIndex={6}
                                                className="cursor-pointer"
                                            />
                                            <Label
                                                htmlFor="agree"
                                                className="cursor-pointer text-sm text-gray-600"
                                            >
                                                I agree with
                                            </Label>
                                            <span className="text-sm text-primary-600 transition-colors hover:text-primary-800">
                                                privacy policy
                                            </span>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="mt-8 h-10 w-full cursor-pointer"
                                        tabIndex={7}
                                        data-test="register-user-button"
                                    >
                                        {processing && <Spinner />}
                                        Sign Up
                                    </Button>
                                </>
                            )}
                        </Form>

                        <div className="mt-4 text-center text-xs-plus">
                            <p className="line-clamp-1">
                                <span className="text-gray-600">
                                    Already have an account?
                                </span>{' '}
                                <TextLink
                                    href={login()}
                                    tabIndex={8}
                                    className="text-primary-600 no-underline transition-colors hover:text-primary-800"
                                >
                                    Sign In
                                </TextLink>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
