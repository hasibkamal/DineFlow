import React from 'react';
import { cn } from '@/Core/Frontend/utils/cn';

interface InputProps extends React.ComponentPropsWithoutRef<'input'> {
    hasError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, hasError, ...props }, ref) => {
        return (
            <input
                ref={ref}
                type={type}
                data-slot="input"
                className={cn(
                    // Base styles
                    'flex h-11 w-full rounded-lg border bg-muted px-4 py-3 text-sm text-foreground transition-all duration-200 outline-none',
                    // Placeholder
                    'placeholder:text-sm placeholder:text-muted-foreground',
                    // Focus state
                    'focus:ring-0.5 focus:border-primary focus:bg-background focus:ring-primary/20',
                    // Hover state
                    'hover:border-border',
                    // Default border
                    'border-border',
                    // Disabled state
                    'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
                    // Read-only state
                    'read-only:cursor-not-allowed read-only:bg-muted read-only:text-muted-foreground',
                    // Error state
                    hasError &&
                        'border-red-400 focus:border-red-500 focus:ring-red-500/20',
                    // File input
                    'file:inline-flex file:h-8 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
                    className,
                )}
                {...props}
            />
        );
    },
);
Input.displayName = 'Input';

export type { InputProps };
export { Input };
