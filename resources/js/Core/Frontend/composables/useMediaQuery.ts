import { useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
    return useSyncExternalStore(
        (callback) => {
            if (typeof window === 'undefined') {
                return () => {};
            }

            const mq = window.matchMedia(query);

            mq.addEventListener('change', callback);

            return () => mq.removeEventListener('change', callback);
        },
        () => window.matchMedia(query).matches,
        () => false,
    );
}
