import {
    ArrowRightIcon,
    ExclamationTriangleIcon,
    LockClosedIcon,
} from '@heroicons/react/24/outline';
import { Head, Link } from '@inertiajs/react';
import cms from '@/routes/cms';

export default function Suspended() {
    return (
        <>
            <Head title="Account Suspended" />

            <section className="relative isolate w-full overflow-hidden bg-linear-135 from-red-400 via-red-500 to-red-700">
                {/* Soft brand glows for depth behind the copy */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-28 -left-24 size-72 rounded-full bg-white/30 blur-3xl sm:size-96"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-40 left-1/4 size-80 rounded-full bg-red-700/25 blur-3xl sm:size-[28rem]"
                />

                {/* Copy — capped so the text stays readable on ultra-wide screens */}
                <div className="relative z-10 flex flex-col justify-center px-6 pt-12 pb-14 sm:px-10 sm:pt-16 sm:pb-20 lg:min-h-[calc(100svh-125px)] lg:w-[52%] lg:px-12 lg:py-12 xl:pl-16 2xl:pl-24">
                    <div className="w-full max-w-2xl">
                        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-red-800 shadow-sm sm:text-sm">
                            <ExclamationTriangleIcon
                                className="size-4 shrink-0"
                                strokeWidth={2}
                            />
                            Account Suspended
                        </span>

                        <h1 className="mt-5 text-3xl leading-tight font-bold text-gray-950 sm:mt-6 sm:text-3xl lg:text-4xl xl:text-5xl">
                            Access Restricted
                        </h1>

                        <h2 className="mt-5 text-lg font-semibold text-gray-950 sm:mt-7 sm:text-xl lg:text-2xl">
                            Your account has been suspended
                        </h2>

                        <p className="mt-3 max-w-prose text-sm leading-relaxed font-medium text-gray-900 sm:text-base">
                            We regret to inform you that your account has been
                            suspended due to a violation of our terms of service
                            or other security concerns. If you believe this is a
                            mistake or would like to appeal, please contact our
                            support team.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10">
                            <Link
                                href={cms.index()}
                                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold tracking-wide text-red-800 uppercase shadow-sm transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 sm:text-sm"
                            >
                                Back to Home
                                <ArrowRightIcon
                                    className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                                    strokeWidth={2}
                                />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Illustration on the curved white panel */}
                <div className="relative flex min-h-[24rem] items-center justify-center overflow-hidden bg-white px-6 pt-12 pb-12 max-lg:rounded-tl-[40%_2rem] max-lg:rounded-tr-[40%_2rem] sm:min-h-[28rem] sm:px-10 sm:pt-16 sm:pb-16 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[52%] lg:rounded-tl-[18%_40%] lg:rounded-bl-[18%_40%] lg:px-0 lg:py-6 lg:pr-[2%] lg:pl-[17%]">
                    <div className="flex size-48 items-center justify-center rounded-full bg-red-50 sm:size-64">
                        <LockClosedIcon
                            className="size-24 text-red-600 sm:size-32"
                            strokeWidth={1.5}
                        />
                    </div>
                </div>
            </section>
        </>
    );
}
