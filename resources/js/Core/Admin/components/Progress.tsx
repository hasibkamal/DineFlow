import clsx from 'clsx';
import type {
    ComponentPropsWithoutRef,
    CSSProperties,
    ForwardedRef,
    ReactNode,
} from 'react';
import { forwardRef } from 'react';

import type { ColorType } from '@/Core/Admin/utils/colors';
import { setThisClass } from '@/Core/Admin/utils/colors';

type Variant = 'default' | 'soft';

export type ProgressProps = {
    children?: ReactNode;
    value?: number;
    showRail?: boolean;
    isActive?: boolean;
    isIndeterminate?: boolean;
    unstyled?: boolean;
    color?: ColorType;
    variant?: Variant;
    className?: string;
    classNames?: {
        root?: string;
        bar?: string;
    };
    animationDuration?: CSSProperties['animationDuration'];
    style?: CSSProperties;
    rootProps?: Record<string, unknown>;
} & ComponentPropsWithoutRef<'div'>;

const Progress = forwardRef(
    (props: ProgressProps, ref: ForwardedRef<HTMLDivElement>) => {
        const {
            children,
            value = 0,
            showRail = true,
            isActive = false,
            isIndeterminate = false,
            unstyled = false,
            color = 'neutral',
            variant = 'default',
            className,
            classNames,
            animationDuration,
            style = {},
            rootProps = {},
            ...rest
        } = props;

        return (
            <div
                {...rootProps}
                className={clsx(
                    'progress-rail',
                    showRail &&
                        !unstyled && [
                            color === 'neutral' || variant !== 'soft'
                                ? 'bg-gray-150'
                                : [setThisClass(color), 'bg-this/[.15]'],
                        ],
                    className,
                    classNames?.root,
                )}
            >
                <div
                    ref={ref}
                    {...rest}
                    className={clsx(
                        'progress relative rounded-full transition-[width] ease-out',
                        !unstyled && [
                            color === 'neutral'
                                ? 'bg-gray-500'
                                : [setThisClass(color), 'bg-this'],
                        ],
                        isActive && 'is-active',
                        isIndeterminate
                            ? 'is-indeterminate'
                            : 'flex items-center justify-end leading-none',
                        classNames?.bar,
                    )}
                    style={{
                        width: isIndeterminate ? '100%' : `${value}%`,
                        animationDuration,
                        ...style,
                    }}
                >
                    {children}
                </div>
            </div>
        );
    },
);

Progress.displayName = 'Progress';

export { Progress };
