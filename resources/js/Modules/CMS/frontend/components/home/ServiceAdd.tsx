const ShieldBadge = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 80"
        className="h-14 w-auto shrink-0 sm:h-16 lg:h-20"
        aria-hidden
    >
        <path
            d="M32 2 L60 14 L60 38 C60 58 32 74 32 74 C32 74 4 58 4 38 L4 14 Z"
            fill="#1ccfcb"
            stroke="#029ea3"
            strokeWidth="2"
        />
        <path
            d="M32 8 L54 18 L54 38 C54 54 32 68 32 68 C32 68 10 54 10 38 L10 18 Z"
            fill="#4fe0db"
        />
        <polyline
            points="20,38 28,48 44,30"
            fill="none"
            stroke="#00215f"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const ServiceAdd = () => {
    return (
        <div className="mx-auto max-w-screen-2xl px-3 sm:px-10">
            <div className="relative overflow-hidden rounded-xl bg-linear-to-r from-primary-800 via-primary-600 to-electric-700">
                {/* Background image under a navy-to-teal brand overlay */}
                <img
                    src="/images/service_quotation_bg.jpg"
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-20"
                />

                {/* Mobile: stacked layout */}
                <div className="relative flex flex-col items-center gap-4 px-6 py-6 sm:flex-row sm:px-10 sm:py-4 lg:px-16 lg:py-5">
                    {/* Shield — hidden on very small, shown from sm */}
                    <div className="hidden shrink-0 sm:block">
                        <ShieldBadge />
                    </div>

                    {/* Center: heading + description */}
                    <div className="flex flex-1 flex-col items-center text-center">
                        <h2 className="text-lg font-extrabold tracking-tight text-white sm:text-xl lg:text-3xl">
                            Secure Procurement
                        </h2>
                        <p className="mt-2 max-w-2xl text-xs text-white/90 sm:text-sm">
                            Transparent pricing, secure order processing, and
                            reliable transaction records for confident
                            industrial purchasing.
                        </p>
                    </div>

                    {/* CTA button */}
                    <a
                        href="#"
                        className="shrink-0 rounded-full bg-white px-6 py-2.5 text-sm font-bold whitespace-nowrap text-primary-700 transition-colors hover:bg-electric-50"
                    >
                        Learn More
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ServiceAdd;
