import clsx from 'clsx';
import type { CSSProperties, ForwardedRef, ReactNode } from 'react';
import { Children, forwardRef, useMemo } from 'react';

import type { ColorType } from '@/Core/Admin/utils/colors';
import { setThisClass } from '@/Core/Admin/utils/colors';

function getPathStyles(
    value: number,
    offsetDegree: number | undefined,
    gapDegree: number,
    strokeWidth: number,
): { pathString: string; pathStyle: CSSProperties } {
    const radius = 50;
    const beginPositionX = 0;
    const beginPositionY = radius;
    const endPositionX = 0;
    const endPositionY = 2 * radius;
    const centerX = 50 + strokeWidth / 2;

    const pathString = `M ${centerX},${centerX} m ${beginPositionX},${beginPositionY}
      a ${radius},${radius} 0 1 1 ${endPositionX},${-endPositionY}
      a ${radius},${radius} 0 1 1 ${-endPositionX},${endPositionY}`;

    const len = Math.PI * 2 * radius;

    const pathStyle: CSSProperties = {
        strokeDasharray: `${(value / 100) * (len - gapDegree)}px ${100 * 8}px`,
        strokeDashoffset: `-${gapDegree / 2}px`,
        transformOrigin: offsetDegree ? 'center' : undefined,
        transform: offsetDegree ? `rotate(${offsetDegree}deg)` : undefined,
    };

    return { pathString, pathStyle };
}

export interface CirclebarProps {
    value: number;
    offsetDegree?: number;
    gapDegree?: number;
    gapOffsetDegree?: number;
    strokeWidth?: number;
    strokeLinecap?: 'butt' | 'round' | 'square';
    isActive?: boolean;
    size?: number;
    showRail?: boolean;
    color?: ColorType;
    variant?: 'default' | 'soft';
    className?: string;
    classNames?: {
        root?: string;
        wrapper?: string;
        svg?: string;
        content?: string;
    };
    children?: ReactNode;
}

export const Circlebar = forwardRef(
    (
        {
            value,
            offsetDegree,
            gapDegree = 0,
            gapOffsetDegree = 0,
            strokeWidth = 6,
            strokeLinecap = 'round',
            isActive = false,
            size = 24,
            showRail = true,
            color = 'neutral',
            variant = 'default',
            className,
            classNames = {},
            children,
        }: CirclebarProps,
        ref: ForwardedRef<HTMLDivElement>,
    ) => {
        const viewBoxSize = 100 + strokeWidth;

        const { pathString: railPathString, pathStyle: railPathStyle } =
            useMemo(
                () => getPathStyles(100, 0, gapDegree, strokeWidth),
                [gapDegree, strokeWidth],
            );

        const { pathString: fillPathString, pathStyle: fillPathStyle } =
            useMemo(
                () =>
                    getPathStyles(
                        value || 0,
                        offsetDegree,
                        gapDegree,
                        strokeWidth,
                    ),
                [gapDegree, offsetDegree, strokeWidth, value],
            );

        const strokeClass =
            color === 'neutral'
                ? 'stroke-gray-500'
                : [setThisClass(color), 'stroke-this'];

        return (
            <div className={clsx('max-w-full', classNames.root)} ref={ref}>
                <div
                    className={clsx(
                        'circlebar-wrapper relative inline-block',
                        classNames.wrapper,
                    )}
                    style={{
                        width: `${size / 4}rem`,
                        height: `${size / 4}rem`,
                    }}
                >
                    <svg
                        style={{
                            transform: gapOffsetDegree
                                ? `rotate(${gapOffsetDegree}deg)`
                                : undefined,
                        }}
                        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                        className={clsx(
                            'circlebar-svg',
                            className,
                            classNames.svg,
                        )}
                    >
                        {showRail && (
                            <path
                                d={railPathString}
                                strokeWidth={strokeWidth}
                                strokeLinecap={strokeLinecap}
                                fill="none"
                                style={railPathStyle}
                                className={clsx(
                                    'circlebar-rail-path',
                                    color === 'neutral' || variant !== 'soft'
                                        ? 'stroke-gray-150'
                                        : [
                                              setThisClass(color),
                                              'stroke-this/[.15]',
                                          ],
                                )}
                            />
                        )}

                        <path
                            d={fillPathString}
                            strokeWidth={strokeWidth}
                            strokeLinecap={strokeLinecap}
                            fill="none"
                            style={{
                                ...fillPathStyle,
                                transitionProperty: 'stroke-dasharray',
                                transitionDuration: '200ms',
                            }}
                            className={clsx(
                                'circlebar-inner-path ease-out',
                                strokeClass,
                            )}
                        />

                        {isActive && (
                            <path
                                d={fillPathString}
                                strokeWidth={strokeWidth}
                                strokeLinecap={strokeLinecap}
                                fill="none"
                                style={{
                                    ...fillPathStyle,
                                    ['--dashoffset' as string]: `${
                                        ((value || 0) / 100) *
                                        (Math.PI * 100 - gapDegree)
                                    }px`,
                                    transformOrigin: 'center',
                                    transform: `rotate(${(gapDegree / 2) * 1.15}deg)`,
                                }}
                                className="circlebar-active-path stroke-white"
                            />
                        )}
                    </svg>
                    {Children.count(children) > 0 && (
                        <div
                            className={clsx(
                                'absolute inset-0 flex items-center justify-center',
                                classNames.content,
                            )}
                        >
                            {children}
                        </div>
                    )}
                </div>
            </div>
        );
    },
);

Circlebar.displayName = 'Circlebar';
