import { useEffect, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useEventListener<
    KW extends keyof WindowEventMap,
    T extends HTMLElement | null = HTMLElement,
>(
    eventName: KW,
    handler: (event: WindowEventMap[KW]) => void,
    element?: RefObject<T>,
    options?: boolean | AddEventListenerOptions,
) {
    const savedHandler = useRef(handler);

    useLayoutEffect(() => {
        savedHandler.current = handler;
    }, [handler]);

    useEffect(() => {
        const targetElement: T | Window = element?.current ?? window;

        if (!(targetElement && targetElement.addEventListener)) {
            return;
        }

        const listener = (event: Event) => {
            savedHandler.current(event as WindowEventMap[KW]);
        };

        targetElement.addEventListener(eventName, listener, options);

        return () => {
            targetElement.removeEventListener(eventName, listener, options);
        };
    }, [eventName, element, options]);
}
