import clsx from 'clsx';
import type { ElementType, ForwardedRef, ReactNode } from 'react';
import { forwardRef } from 'react';

import type {
    PolymorphicComponentProps,
    PolymorphicRef,
} from '@/Core/Admin/types/polymorphic';
import { usePaginationContext } from './Pagination.context';

type PaginationControlOwnProps<E extends ElementType = 'button'> = {
    component?: E;
    active?: boolean;
    disabled?: boolean;
    className?: string;
    children?: ReactNode;
};

export type PaginationControlProps<E extends ElementType = 'button'> =
    PolymorphicComponentProps<E, PaginationControlOwnProps<E>>;

const PaginationControlInner = forwardRef(
    <C extends ElementType = 'button'>(props: any, ref: ForwardedRef<any>) => {
        const { component, active, className, disabled, children, ...rest } =
            props as PaginationControlProps<C>;
        const ctx = usePaginationContext();
        const Component = component || 'button';

        return (
            <Component
                {...rest}
                ref={ref}
                data-active={active || undefined}
                data-disabled={disabled || undefined}
                onClick={
                    disabled ? (e: any) => e.preventDefault() : rest.onClick
                }
                className={clsx(
                    'pagination-control cursor-pointer',
                    [
                        active
                            ? 'active bg-this text-white'
                            : [
                                  disabled
                                      ? 'pointer-events-none cursor-not-allowed bg-[#EDEDED]'
                                      : 'bg-[#EDEDED] hover:bg-[#E5E5E5] focus-visible:bg-[#E5E5E5] active:bg-gray-300/80',
                              ],
                    ],
                    ctx.classNames?.control,
                    className,
                )}
            >
                {children}
            </Component>
        );
    },
);

type PaginationControlComponent = (<E extends ElementType = 'button'>(
    props: PaginationControlProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & { displayName?: string };

export const PaginationControl =
    PaginationControlInner as PaginationControlComponent;
PaginationControl.displayName = 'PaginationControl';
