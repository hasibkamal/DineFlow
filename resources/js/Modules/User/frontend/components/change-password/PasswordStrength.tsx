import { cn } from '@/Core/Shared/utils/utils';

import type {
    PasswordRequirement,
    PasswordStrengthLevel,
} from '../../types/change-password/change-password';

interface PasswordStrengthProps {
    requirements: PasswordRequirement[];
}

const LEVEL_ORDER: PasswordStrengthLevel[] = ['weak', 'fair', 'good', 'strong'];

const LEVEL_META: Record<
    PasswordStrengthLevel,
    { label: string; bar: string; text: string }
> = {
    weak: { label: 'Weak', bar: 'bg-destructive', text: 'text-destructive' },
    fair: { label: 'Fair', bar: 'bg-amber-500', text: 'text-amber-600' },
    good: { label: 'Good', bar: 'bg-blue-500', text: 'text-blue-600' },
    strong: {
        label: 'Strong',
        bar: 'bg-emerald-500',
        text: 'text-emerald-600',
    },
};

const resolveLevel = (met: number, total: number): PasswordStrengthLevel => {
    const ratio = total === 0 ? 0 : met / total;

    if (ratio <= 0.4) {
        return 'weak';
    }

    if (ratio <= 0.6) {
        return 'fair';
    }

    if (ratio < 1) {
        return 'good';
    }

    return 'strong';
};

export function PasswordStrength({ requirements }: PasswordStrengthProps) {
    const met = requirements.filter((requirement) => requirement.isMet).length;
    const level = resolveLevel(met, requirements.length);
    const activeIndex = LEVEL_ORDER.indexOf(level);
    const meta = LEVEL_META[level];

    return (
        <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                    Password strength
                </span>
                <span className={cn('text-xs font-semibold', meta.text)}>
                    {meta.label}
                </span>
            </div>
            <div className="flex items-center gap-1.5">
                {LEVEL_ORDER.map((segment, index) => (
                    <span
                        key={segment}
                        className={cn(
                            'h-1.5 flex-1 rounded-full transition-colors duration-300',
                            index <= activeIndex ? meta.bar : 'bg-muted',
                        )}
                    />
                ))}
            </div>
        </div>
    );
}
