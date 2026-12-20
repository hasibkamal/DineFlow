import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void): () => void {
    window.addEventListener('resize', onChange);

    return () => window.removeEventListener('resize', onChange);
}

function getSnapshot(): number {
    return window.innerWidth;
}

function getServerSnapshot(): number {
    return 0;
}

/**
 * Viewport width. Charts size their columns off the viewport rather than off
 * their container, so the same breakpoints apply wherever a card is placed.
 */
export function useWindowWidth(): number {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
