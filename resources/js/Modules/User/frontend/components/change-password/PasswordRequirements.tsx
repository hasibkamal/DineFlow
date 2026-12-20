import { Check, X } from 'lucide-react';

import { cn } from '@/Core/Shared/utils/utils';

import type { PasswordRequirement } from '../../types/change-password/change-password';

interface PasswordRequirementsProps {
    requirements: PasswordRequirement[];
}

export function PasswordRequirements({
    requirements,
}: PasswordRequirementsProps) {
    return (
        <div className="rounded-lg border border-border/60 bg-muted/40 p-4">
            <p className="mb-3 text-xs font-medium text-muted-foreground">
                Your password must contain
            </p>
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {requirements.map((requirement) => (
                    <li
                        key={requirement.id}
                        className="flex items-center gap-2"
                    >
                        <span
                            className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
                                requirement.isMet
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-muted-foreground/20 text-muted-foreground',
                            )}
                        >
                            {requirement.isMet ? (
                                <Check className="h-2.5 w-2.5" />
                            ) : (
                                <X className="h-2.5 w-2.5" />
                            )}
                        </span>
                        <span
                            className={cn(
                                'text-xs transition-colors duration-200',
                                requirement.isMet
                                    ? 'text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        >
                            {requirement.label}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
