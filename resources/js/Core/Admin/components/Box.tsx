import clsx from 'clsx';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

export type BoxProps<T extends ElementType = 'div'> = {
    component?: T;
    className?: string;
    children?: ReactNode;
} & ComponentPropsWithoutRef<T>;

type AnyProps = Record<string, any>;

export function Box<T extends ElementType = 'div'>({
    component,
    className,
    ...rest
}: BoxProps<T> & AnyProps) {
    const Component = component || 'div';

    return (
        <Component
            className={clsx('relative wrap-break-word print:border', className)}
            {...rest}
        />
    );
}
