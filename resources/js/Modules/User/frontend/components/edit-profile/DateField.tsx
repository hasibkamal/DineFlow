import flatpickr from 'flatpickr';
import type { Instance } from 'flatpickr/dist/types/instance';
import { Calendar } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Label } from '@/Core/Shared/components/label';
import { cn } from '@/Core/Shared/utils/utils';

import 'flatpickr/dist/themes/light.css';

interface DateFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export function DateField({
    id,
    label,
    value,
    onChange,
    placeholder = 'Choose date...',
}: DateFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const fpRef = useRef<Instance | null>(null);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        if (!inputRef.current) {
            return;
        }

        fpRef.current = flatpickr(inputRef.current, {
            dateFormat: 'Y-m-d',
            disableMobile: true,
            onChange: (_dates, dateStr) => onChangeRef.current(dateStr),
        });

        return () => {
            fpRef.current?.destroy();
            fpRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (fpRef.current && fpRef.current.input.value !== value) {
            fpRef.current.setDate(value, false);
        }
    }, [value]);

    return (
        <div className="flex flex-col gap-2.5">
            <Label htmlFor={id} className="text-muted-foreground">
                {label}
            </Label>
            <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                </span>
                <input
                    ref={inputRef}
                    id={id}
                    readOnly
                    placeholder={placeholder}
                    className={cn(
                        'flex h-11 w-full min-w-0 cursor-pointer rounded-md border border-input bg-transparent px-3 py-1 pl-10 text-base shadow-none transition-[color,box-shadow] outline-none placeholder:text-muted-foreground md:text-sm',
                        'focus-visible:border-primary focus-visible:ring-0',
                    )}
                />
            </div>
        </div>
    );
}
