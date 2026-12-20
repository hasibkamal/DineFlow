import clsx from 'clsx';
import { Check } from 'lucide-react';

export interface StepperStep {
    key: string;
    label: string;
}

interface StepperProps {
    steps: StepperStep[];
    currentStep: number;
    completedSteps: Set<string>;
    onStepClick: (index: number) => void;
    /** 'vertical' switches to a side rail at the sm breakpoint (the default); 'horizontal' stays a top row at every size. */
    orientation?: 'vertical' | 'horizontal';
    className?: string;
}

/**
 * Visual port of the legacy KYC form's Stepper
 * (app/src/app/pages/forms/KYCForm/Stepper.tsx), recolored to this app's
 * primary ramp (navy, `data-theme-primary="navy"`) and gray palette,
 * independent of this app's shadcn theme tokens.
 */
export function Stepper({
    steps,
    currentStep,
    completedSteps,
    onStepClick,
    orientation = 'vertical',
    className,
}: StepperProps) {
    return (
        <ol
            className={clsx(
                'steps text-xs sm:text-sm',
                orientation === 'horizontal' && 'steps-horizontal',
                className,
            )}
        >
            {steps.map((step, index) => {
                const isDone = completedSteps.has(step.key);
                const isClickable =
                    isDone || completedSteps.has(steps[index - 1]?.key);

                return (
                    <li
                        key={step.key}
                        className={clsx(
                            'step',
                            currentStep > index
                                ? 'before:bg-primary-500'
                                : 'before:bg-[#E5E5E5]',
                        )}
                    >
                        <button
                            type="button"
                            className={clsx(
                                'step-header rounded-full outline-none',
                                isClickable && 'cursor-pointer',
                                currentStep === index &&
                                    'ring-2 ring-primary-500',
                                isDone
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-[#E5E5E5] text-gray-950',
                            )}
                            onClick={
                                isClickable
                                    ? () =>
                                          currentStep !== index &&
                                          onStepClick(index)
                                    : undefined
                            }
                            disabled={!isClickable}
                        >
                            {isDone ? (
                                <Check className="size-4.5" />
                            ) : (
                                index + 1
                            )}
                        </button>
                        <h3 className="text-gray-800">
                            <button
                                type="button"
                                tabIndex={-1}
                                className={clsx(
                                    'text-start outline-none',
                                    isClickable
                                        ? 'cursor-pointer hover:text-primary-700'
                                        : 'cursor-default',
                                )}
                                onClick={
                                    isClickable
                                        ? () =>
                                              currentStep !== index &&
                                              onStepClick(index)
                                        : undefined
                                }
                                disabled={!isClickable}
                            >
                                {step.label}
                            </button>
                        </h3>
                    </li>
                );
            })}
        </ol>
    );
}
