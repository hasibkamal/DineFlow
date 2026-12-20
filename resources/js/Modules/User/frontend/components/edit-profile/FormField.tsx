import type { ComponentProps, ReactNode } from 'react';

import { Input } from '@/Core/Shared/components/input';
import { Label } from '@/Core/Shared/components/label';
import { cn } from '@/Core/Shared/utils/utils';

interface FormFieldProps extends ComponentProps<'input'> {
    label: string;
    id: string;
    icon?: ReactNode;
}

export function FormField({
    label,
    id,
    icon,
    className,
    ...props
}: FormFieldProps) {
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
                    className={cn(
                        'h-11 shadow-none focus-visible:border-primary focus-visible:ring-0',
                        icon && 'pl-10',
                        className,
                    )}
                    {...props}
                />
            </div>
        </div>
    );
}
