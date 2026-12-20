import clsx from 'clsx';
import type {
    ElementType,
    ForwardedRef,
    HTMLAttributes,
    MouseEvent,
    ReactNode,
    RefObject,
} from 'react';
import { forwardRef } from 'react';

import { useUncontrolled } from '@/Core/Admin/composables/useUncontrolled';
import type {
    PolymorphicComponentProps,
    PolymorphicRef,
} from '@/Core/Admin/types/polymorphic';

type SwapValue = 'on' | 'off';

export interface SwapComponentProps extends HTMLAttributes<HTMLElement> {
    component?: ElementType;
    children?: ReactNode;
    ref?: RefObject<HTMLElement>;
}

function createSwapComponent({ currentVal }: { currentVal: SwapValue }) {
    const Component = ({
        children,
        className,
        component: CustomComponent = 'div',
        ref,
        ...rest
    }: SwapComponentProps & { [key: string]: any }) => {
        return (
            <CustomComponent
                {...{ [`data-swap-${currentVal}`]: true }}
                ref={ref}
                className={clsx(
                    'z-10 col-start-1 row-start-1 fill-current transition-[transform,opacity] duration-300 ease-out',
                    `swap-${currentVal}`,
                    className,
                )}
                {...rest}
            >
                {children}
            </CustomComponent>
        );
    };

    Component.displayName = `Swap${currentVal}`;

    return Component;
}

export const SwapOn = createSwapComponent({ currentVal: 'on' });
export const SwapOff = createSwapComponent({ currentVal: 'off' });

type SwapEffect = 'fade' | 'flip' | 'rotate';

type SwapOwnProps<E extends ElementType = 'div'> = {
    value?: SwapValue;
    defaultValue?: SwapValue;
    onChange?: (value: SwapValue) => void;
    disabled?: boolean;
    effect?: SwapEffect;
    children?: ReactNode;
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    component?: E;
};

type SwapProps<E extends ElementType = 'div'> = PolymorphicComponentProps<
    E,
    SwapOwnProps<E>
>;

const SwapInner = forwardRef(
    <T extends ElementType = 'input'>(props: any, ref: ForwardedRef<any>) => {
        const {
            children,
            component: Component = 'div',
            effect = 'fade',
            value,
            className,
            defaultValue,
            onChange,
            disabled,
            onClick,
            ...rest
        } = props as SwapProps<T>;

        const [_value, handleChange] = useUncontrolled({
            value,
            defaultValue,
            finalValue: 'on',
            onChange,
        });

        const handleClick = (e: MouseEvent<HTMLElement>) => {
            if (!disabled) {
                handleChange(_value === 'on' ? 'off' : 'on');
            }

            onClick?.(e);
        };

        return (
            <Component
                data-swap-value={_value}
                ref={ref}
                disabled={disabled}
                data-disabled={disabled}
                data-swap-effect={effect}
                className={clsx(
                    'swap relative inline-grid place-content-center select-none',
                    effect === 'flip' && 'swap-flip',
                    effect === 'rotate' && 'swap-rotate',
                    _value === 'on'
                        ? 'swap-active **:data-swap-on:z-11'
                        : '**:data-swap-off:z-11',
                    disabled
                        ? 'cursor-not-allowed opacity-60'
                        : 'cursor-pointer',
                    className,
                )}
                onClick={handleClick}
                {...rest}
            >
                {children}
            </Component>
        );
    },
);

type SwapComponent = (<E extends ElementType = 'div'>(
    props: SwapProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & { displayName?: string };

export const Swap = SwapInner as SwapComponent;
Swap.displayName = 'Swap';
