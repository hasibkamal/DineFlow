import clsx from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Shared visual styling for every square toolbar action. Exposed as a plain
 * class-builder (not just the `ToolbarButton` component below) so popover
 * triggers — which must render as HeadlessUI's own `PopoverButton`, not a
 * nested `<button>` — can match it exactly without invalid nested markup.
 */
export function toolbarButtonClasses(active?: boolean, className?: string) {
    return clsx(
        'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-600 transition-colors',
        'hover:bg-gray-200/70 hover:text-gray-800',
        'focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:outline-none',
        'disabled:pointer-events-none disabled:opacity-40',
        active &&
            'bg-primary-600/10 text-primary-600 hover:bg-primary-600/15 hover:text-primary-600',
        className,
    );
}

interface ToolbarButtonProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'type'
> {
    active?: boolean;
    label: string;
    children: ReactNode;
}

/** Compact square icon button used for direct (non-popover) toolbar actions. */
export function ToolbarButton({
    active,
    label,
    children,
    className,
    disabled,
    ...props
}: ToolbarButtonProps) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            disabled={disabled}
            className={toolbarButtonClasses(active, className)}
            {...props}
        >
            {children}
        </button>
    );
}

/** Thin vertical rule used to group related toolbar actions. */
export function ToolbarSeparator() {
    return (
        <span
            aria-hidden="true"
            className="mx-1 h-5 w-px shrink-0 self-center bg-gray-300"
        />
    );
}
