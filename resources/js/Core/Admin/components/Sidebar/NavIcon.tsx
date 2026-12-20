import { clsx } from 'clsx';
import { navigationIcons } from '@/Core/Admin/navigation/icons';

/** A stroke icon from the admin icon set. */
export function NavIcon({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={clsx('momo-ic size-5 shrink-0', className)}
        >
            <path d={navigationIcons[name] ?? ''} />
        </svg>
    );
}
