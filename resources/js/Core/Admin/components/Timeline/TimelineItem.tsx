import clsx from 'clsx';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { forwardRef } from 'react';

import type { ColorType } from '@/Core/Admin/utils/colors';
import { setThisClass } from '@/Core/Admin/utils/colors';
import type { TimelineVariant } from './context';
import { useTimelineContext } from './context';

export type TimelineItemProps = {
    children?: ReactNode;
    title?: string;
    time?: string | number;
    point?: ReactNode;
    color?: ColorType;
    variant?: TimelineVariant;
    className?: string;
    classNames?: {
        root?: string;
        point?: string;
        contentWrapper?: string;
        title?: string;
        time?: string;
        content?: string;
    };
    isPing?: boolean;
} & ComponentPropsWithoutRef<'div'>;

dayjs.extend(relativeTime);

const variants = {
    filled: 'bg-this',
    outlined: 'border-2 border-this',
};

const neutralVariant = {
    filled: 'bg-gray-300',
    outlined: 'border-2 border-gray-300',
};

const TimelineItem = forwardRef<HTMLDivElement, TimelineItemProps>(
    (
        {
            children,
            title,
            time,
            point,
            color = 'neutral',
            variant,
            className,
            classNames = {},
            isPing,
            ...rest
        },
        ref,
    ) => {
        const ctx = useTimelineContext();

        const mergedVariant = variant || ctx.variant;

        const formattedTime = dayjs(time).fromNow();

        const pointNode = (
            <div
                className={clsx(
                    'timeline-item-point relative flex shrink-0 items-center justify-center rounded-full',
                    color === 'neutral'
                        ? neutralVariant[mergedVariant]
                        : [setThisClass(color), variants[mergedVariant]],
                    classNames?.point,
                )}
            >
                {isPing && (
                    <span className="inline-flex h-full w-full animate-ping rounded-full bg-inherit opacity-80"></span>
                )}
            </div>
        );

        return (
            <div
                className={clsx('timeline-item', className, classNames?.root)}
                ref={ref}
                {...rest}
            >
                {point ? point : pointNode}

                <div
                    className={clsx(
                        'timeline-item-content-wrappper',
                        classNames?.contentWrapper,
                    )}
                >
                    <div className="flex flex-col pb-1.5">
                        {title && (
                            <h3
                                className={clsx(
                                    'pb-1.5 leading-none font-medium text-gray-600',
                                    classNames?.title,
                                )}
                            >
                                {title}
                            </h3>
                        )}
                        {time && (
                            <span
                                className={clsx(
                                    'text-xs text-gray-400',
                                    classNames?.time,
                                )}
                            >
                                {formattedTime}
                            </span>
                        )}
                    </div>
                    <div
                        className={clsx(
                            'timeline-item-content py-1',
                            classNames?.content,
                        )}
                    >
                        {children}
                    </div>
                </div>
            </div>
        );
    },
);

TimelineItem.displayName = 'TimelineItem';

export { TimelineItem };
