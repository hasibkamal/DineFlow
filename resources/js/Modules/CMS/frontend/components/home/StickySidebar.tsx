import { SignalIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import { ChevronUp, Headphones, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const ITEMS = [
    {
        id: 'rfq',
        label: 'RFQ',
        to: '/rfqs/create',
    },
    {
        id: 'inquiry',
        label: 'Inquiry',
        to: '/inquiries/create',
    },
    {
        id: 'help',
        label: 'Help',
        to: '/help',
    },
] as const;

/** Gap kept between the docked sidebar and the footer's top edge. */
const FOOTER_GAP_PX = 16;

const StickySidebar = () => {
    const [showTop, setShowTop] = useState(false);
    const [dockOffset, setDockOffset] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const footer = document.querySelector('footer');
        let frame = 0;

        const measure = () => {
            frame = 0;
            setShowTop(window.scrollY > 300);

            const root = rootRef.current;

            if (!footer || !root) {
                return;
            }

            // The sidebar normally centers on the viewport (top: 50%). Once its
            // centered bottom edge would cross into the footer, push it up by
            // exactly the overlap so it comes to rest just above the footer
            // instead of floating over it.
            const footerTop = footer.getBoundingClientRect().top;
            const centeredBottom =
                window.innerHeight / 2 + root.offsetHeight / 2;
            const overlap = centeredBottom + FOOTER_GAP_PX - footerTop;

            setDockOffset(overlap > 0 ? overlap : 0);
        };

        const onScrollOrResize = () => {
            if (frame) {
                return;
            }

            frame = requestAnimationFrame(measure);
        };

        measure();
        window.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize);

        return () => {
            if (frame) {
                cancelAnimationFrame(frame);
            }

            window.removeEventListener('scroll', onScrollOrResize);
            window.removeEventListener('resize', onScrollOrResize);
        };
    }, []);

    return (
        <div
            ref={rootRef}
            style={
                dockOffset > 0
                    ? { transform: `translateY(calc(-50% - ${dockOffset}px))` }
                    : undefined
            }
            className="fixed top-1/2 right-0 z-30 hidden -translate-y-1/2 flex-col gap-2 md:flex"
        >
            {/* Main sidebar items */}
            <div className="flex flex-col overflow-hidden rounded-l-lg border border-gray-300 bg-white shadow-md">
                {ITEMS.map(({ id, label, to }, index) => (
                    <Link
                        key={id}
                        href={to}
                        className={`group flex w-11 flex-col items-center justify-center gap-1 py-2 text-gray-600 transition-colors duration-200 hover:bg-primary/5 hover:text-primary lg:w-14 lg:gap-1.5 lg:py-3 ${
                            index > 0 ? 'border-t border-gray-200' : ''
                        }`}
                    >
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 transition-colors duration-200 group-hover:bg-primary/10 lg:h-7 lg:w-7">
                            {id === 'rfq' && (
                                <SignalIcon className="h-3 w-3 text-gray-600 transition-colors group-hover:text-primary lg:h-3.5 lg:w-3.5" />
                            )}
                            {id === 'inquiry' && (
                                <Mail
                                    className="h-3 w-3 text-gray-600 transition-colors group-hover:text-primary lg:h-3.5 lg:w-3.5"
                                    strokeWidth={1.8}
                                />
                            )}
                            {id === 'help' && (
                                <Headphones
                                    className="h-3 w-3 text-gray-600 transition-colors group-hover:text-primary lg:h-3.5 lg:w-3.5"
                                    strokeWidth={1.8}
                                />
                            )}
                        </div>
                        <span className="text-[9px] leading-none font-semibold tracking-wide text-gray-700 transition-colors group-hover:text-primary lg:text-[10px]">
                            {label}
                        </span>
                    </Link>
                ))}
            </div>

            {/* Back to top — always rendered to prevent height/position shift */}
            <div
                className={`flex flex-col overflow-hidden rounded-l-lg border border-gray-300 bg-white shadow-md transition-opacity duration-300 will-change-[opacity] ${
                    showTop ? 'visible opacity-100' : 'invisible opacity-0'
                }`}
            >
                <button
                    onClick={() =>
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                    }
                    aria-label="Back to top"
                    tabIndex={showTop ? 0 : -1}
                    className="group flex w-11 flex-col items-center justify-center gap-1 py-2 text-gray-600 transition-colors duration-200 hover:bg-primary/5 hover:text-primary lg:w-14 lg:gap-1.5 lg:py-3"
                >
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 transition-colors duration-200 group-hover:bg-primary/10 lg:h-7 lg:w-7">
                        <ChevronUp className="h-3 w-3 text-gray-600 transition-colors group-hover:text-primary lg:h-3.5 lg:w-3.5" />
                    </div>
                    <span className="text-[9px] leading-none font-semibold tracking-wide text-gray-700 transition-colors group-hover:text-primary lg:text-[10px]">
                        Top
                    </span>
                </button>
            </div>
        </div>
    );
};

export default StickySidebar;
