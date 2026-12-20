import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { createStore } from 'zustand';

import type { TimelineContextType, TimelineVariant } from './context';
import { TimelineStoreContext } from './context';

export interface TimelineProps {
    className?: string;
    pointSize?: string;
    lineWidth?: string;
    variant?: TimelineVariant;
    lineSpace?: string;
    style?: CSSProperties;
    children?: ReactNode;
}

const Timeline = (props: TimelineProps) => {
    const {
        className,
        pointSize = '0.75rem',
        lineWidth = '1px',
        variant = 'filled',
        lineSpace,
        style,
        children,
    } = props;

    const [store] = useState(() =>
        createStore<TimelineContextType>(() => ({ variant })),
    );

    useEffect(() => {
        store.setState({ variant }, true);
    }, [store, variant]);

    return (
        <TimelineStoreContext.Provider value={store}>
            <div
                className={clsx(
                    'timeline flex flex-col',
                    lineSpace && 'line-space',
                    className,
                )}
                style={
                    {
                        '--timeline-point-size': pointSize,
                        '--timeline-line-width': lineWidth,
                        '--timeline-line-space': lineSpace,
                        ...style,
                    } as CSSProperties
                }
            >
                {children}
            </div>
        </TimelineStoreContext.Provider>
    );
};

Timeline.displayName = 'Timeline';

export { Timeline };
