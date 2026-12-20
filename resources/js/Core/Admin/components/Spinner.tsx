import clsx from 'clsx';
import type { ElementType, ForwardedRef, ReactNode } from 'react';
import { forwardRef } from 'react';

import type {
    PolymorphicComponentProps,
    PolymorphicRef,
} from '@/Core/Admin/types/polymorphic';
import type { ColorType } from '@/Core/Admin/utils/colors';
import { setThisClass } from '@/Core/Admin/utils/colors';

type SpinnerVariant = 'default' | 'soft' | 'innerDot';

type SpinnerOwnProps<E extends ElementType = 'div'> = {
    component?: E;
    color?: ColorType;
    variant?: SpinnerVariant;
    unstyled?: boolean;
    isElastic?: boolean;
    className?: string;
};

export type SpinnerProps<E extends ElementType = 'div'> =
    PolymorphicComponentProps<E, SpinnerOwnProps<E>>;

const variants: Record<SpinnerVariant, string> = {
    default: 'border-this border-r-transparent',
    soft: 'border-this/30 border-r-this',
    innerDot: 'text-this',
};

const SpinnerInner = forwardRef(
    <E extends ElementType = 'div'>(props: any, ref: ForwardedRef<any>) => {
        const {
            component,
            className,
            color = 'primary',
            variant = 'default',
            unstyled,
            isElastic,
            ...rest
        } = props as SpinnerProps<E>;
        const Component = component || 'div';

        return (
            <Component
                ref={ref}
                className={clsx(
                    'spinner-base animate-spin rounded-full',
                    isElastic && 'is-elastic',
                    !unstyled && [
                        'spinner',
                        setThisClass(color === 'neutral' ? 'primary' : color),
                        variants[variant],
                    ],
                    className,
                )}
                {...rest}
            />
        );
    },
);

type SpinnerComponent = (<E extends ElementType = 'div'>(
    props: SpinnerProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & {
    displayName?: string;
};

export const Spinner = SpinnerInner as SpinnerComponent;
Spinner.displayName = 'Spinner';

export const GhostSpinner = forwardRef<
    HTMLDivElement,
    Omit<SpinnerProps, 'color'>
>((props, ref) => {
    const { variant = 'default', className, ...rest } = props;

    return (
        <Spinner
            unstyled
            color="neutral"
            className={clsx(
                'ghost-spinner',
                {
                    'border-white border-r-transparent': variant === 'default',
                    'border-white/30 border-r-white': variant === 'soft',
                    'text-white': variant === 'innerDot',
                },
                className,
            )}
            variant={variant}
            ref={ref}
            {...rest}
        />
    );
});

GhostSpinner.displayName = 'GhostSpinner';
