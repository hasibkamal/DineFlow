import clsx from 'clsx';
import type { ElementType, ForwardedRef, ReactNode } from 'react';
import { forwardRef } from 'react';

import type {
    PolymorphicComponentProps,
    PolymorphicRef,
} from '@/Core/Admin/types/polymorphic';

type Skin = 'none' | 'bordered' | 'shadow';

type CardOwnProps<E extends ElementType = 'div'> = {
    children?: ReactNode;
    className?: string;
    component?: E;
    skin?: Skin;
};

export type CardProps<E extends ElementType = 'div'> =
    PolymorphicComponentProps<E, CardOwnProps<E>>;

const CardInner = forwardRef(
    <E extends ElementType = 'div'>(props: any, ref: ForwardedRef<any>) => {
        const { component, className, children, skin, ...rest } =
            props as CardProps<E>;
        const appliedSkin = skin ?? 'bordered';
        const Component = component || 'div';

        return (
            <Component
                ref={ref}
                className={clsx(
                    'card rounded-lg',
                    appliedSkin !== 'none' && [
                        appliedSkin === 'bordered' &&
                            'border border-gray-200 print:border-0',
                        appliedSkin === 'shadow' &&
                            'bg-white shadow-soft print:shadow-none',
                    ],
                    className,
                )}
                {...rest}
            >
                {children}
            </Component>
        );
    },
);

type CardComponent = (<E extends ElementType = 'div'>(
    props: CardProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & {
    displayName?: string;
};

export const Card = CardInner as CardComponent;
Card.displayName = 'Card';
