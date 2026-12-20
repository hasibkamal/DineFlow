import { clsx } from 'clsx';

/** A white dashboard panel with an optional heading row, as in the admin design. */
export function Card({
    title,
    aside,
    className,
    children,
}: {
    title?: string;
    aside?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <section
            className={clsx(
                'min-w-0 rounded-[14px] border border-[#DADFE5] bg-white p-[18px]',
                className,
            )}
        >
            {(title || aside) && (
                <div className="mb-3 flex items-center gap-3">
                    {title && (
                        <h2 className="mr-auto text-[17px] font-bold text-[#1B222B]">
                            {title}
                        </h2>
                    )}
                    {aside}
                </div>
            )}
            {children}
        </section>
    );
}
