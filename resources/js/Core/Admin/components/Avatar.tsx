import clsx from 'clsx';
import type {
    CSSProperties,
    ElementType,
    ForwardedRef,
    ReactNode,
} from 'react';
import { forwardRef } from 'react';

import type {
    PolymorphicComponentProps,
    PolymorphicRef,
} from '@/Core/Admin/types/polymorphic';
import type { ColorType } from '@/Core/Admin/utils/colors';
import { colorFromText, setThisClass } from '@/Core/Admin/utils/colors';

type AvatarOwnProps<T extends ElementType = 'div'> = {
    component?: T;
    imgComponent?: ElementType;
    alt?: string;
    loading?: React.ImgHTMLAttributes<HTMLImageElement>['loading'];
    imgProps?: React.ComponentPropsWithoutRef<'img'>;
    src?: React.ImgHTMLAttributes<HTMLImageElement>['src'] | null;
    srcSet?: React.ImgHTMLAttributes<HTMLImageElement>['srcSet'] | null;
    name?: string;
    initialColor?: ColorType | 'auto';
    initialVariant?: 'filled' | 'soft';
    initialProps?: Record<string, unknown>;
    classNames?: {
        root?: string;
        display?: string;
        image?: string;
        initial?: string;
    };
    children?: ReactNode;
    size?: number;
    style?: CSSProperties;
    indicator?: ReactNode;
};

export type AvatarProps<E extends ElementType = 'div'> =
    PolymorphicComponentProps<E, AvatarOwnProps<E>>;

const variants = {
    filled: 'bg-this-darker text-white',
    soft: 'text-this-darker bg-this-darker/10',
};

const neutralVariants = {
    filled: 'bg-[#E5E5E5] text-gray-700',
    soft: 'bg-[#EDEDED] text-gray-700',
};

const AvatarInner = forwardRef(
    <T extends ElementType = 'div'>(props: any, ref: ForwardedRef<any>) => {
        const {
            component: Component = 'div' as T,
            imgComponent: ImgComponent = 'img',
            alt,
            loading = 'lazy',
            imgProps,
            src,
            srcSet,
            name,
            initialColor = 'neutral',
            initialVariant = 'filled',
            initialProps,
            className,
            classNames = {},
            children,
            size = 12,
            style,
            indicator,
            ...rest
        } = props as AvatarProps<T>;

        const chars =
            name
                ?.match(/\b(\w)/g)
                ?.slice(0, 2)
                .join('') || '';

        const resolvedColor: ColorType =
            initialColor === 'auto'
                ? colorFromText(chars)
                : (initialColor ?? 'neutral');

        return (
            <Component
                className={clsx(
                    'avatar relative inline-flex shrink-0',
                    className,
                    classNames?.root,
                )}
                style={{
                    height: `${size / 4}rem`,
                    width: `${size / 4}rem`,
                    ...style,
                }}
                ref={ref}
                {...(rest as any)}
            >
                {src || srcSet ? (
                    <ImgComponent
                        className={clsx(
                            'avatar-image avatar-display relative h-full w-full before:absolute before:inset-0 before:rounded-[inherit] before:bg-[#E5E5E5]',
                            classNames?.display,
                            classNames?.image,
                        )}
                        src={src}
                        srcSet={srcSet}
                        alt={alt || name || 'avatar'}
                        loading={loading}
                        {...imgProps}
                    />
                ) : (
                    <div
                        className={clsx(
                            'avatar-initial avatar-display flex h-full w-full items-center justify-center font-medium uppercase select-none',
                            resolvedColor !== 'neutral'
                                ? [
                                      setThisClass(resolvedColor),
                                      variants[initialVariant],
                                  ]
                                : neutralVariants[initialVariant],
                            classNames?.display,
                            classNames?.initial,
                        )}
                        {...initialProps}
                    >
                        {name ? chars : children}
                    </div>
                )}

                {indicator}
            </Component>
        );
    },
);

type AvatarComponent = (<E extends ElementType = 'div'>(
    props: AvatarProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & {
    displayName?: string;
};

export const Avatar = AvatarInner as AvatarComponent;
Avatar.displayName = 'Avatar';

export interface AvatarDotProps {
    component?: ElementType;
    color?: ColorType | 'neutral';
    className?: string;
    [key: string]: any;
}

export const AvatarDot = forwardRef<HTMLElement, AvatarDotProps>(
    (
        {
            component: Component = 'span',
            color = 'neutral',
            className,
            ...rest
        },
        ref,
    ) => {
        return (
            <Component
                ref={ref}
                className={clsx(
                    'avatar-dot absolute block rounded-full border-2 border-white',
                    color === 'neutral'
                        ? 'bg-gray-400'
                        : [
                              'bg-this',
                              setThisClass(
                                  color as Exclude<typeof color, 'neutral'>,
                              ),
                          ],
                    className,
                )}
                {...rest}
            />
        );
    },
);

AvatarDot.displayName = 'AvatarDot';
