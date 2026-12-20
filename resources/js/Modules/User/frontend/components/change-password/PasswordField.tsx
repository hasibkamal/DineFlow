import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { Input } from '@/Core/Shared/components/input';
import { Label } from '@/Core/Shared/components/label';
import { cn } from '@/Core/Shared/utils/utils';

interface PasswordFieldProps extends Omit<ComponentProps<'input'>, 'type'> {
    label: string;
    id: string;
    icon?: ReactNode;
    error?: string;
}

export function PasswordField({
    label,
    id,
    icon,
    error,
    className,
    ...props
}: PasswordFieldProps) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div className="flex flex-col gap-2.5">
            <Label htmlFor={id} className="text-muted-foreground">
                {label}
            </Label>
            <div className="relative">
                {icon ? (
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                        {icon}
                    </span>
                ) : null}
                <Input
                    id={id}
                    type={isVisible ? 'text' : 'password'}
                    aria-invalid={Boolean(error)}
                    className={cn(
                        'h-11 pr-10 shadow-none focus-visible:border-primary focus-visible:ring-0',
                        icon && 'pl-10',
                        error &&
                            'border-destructive focus-visible:border-destructive',
                        className,
                    )}
                    {...props}
                />
                <button
                    type="button"
                    onClick={() => setIsVisible((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={isVisible ? 'Hide password' : 'Show password'}
                >
                    {isVisible ? (
                        <EyeOff className="h-4 w-4" />
                    ) : (
                        <Eye className="h-4 w-4" />
                    )}
                </button>
            </div>
            {error ? (
                <p className="text-xs font-medium text-destructive">{error}</p>
            ) : null}
        </div>
    );
}
