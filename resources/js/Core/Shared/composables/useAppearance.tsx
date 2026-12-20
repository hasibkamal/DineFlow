import { useSyncExternalStore } from 'react';

export type PrimaryTheme =
    | 'navy'
    | 'indigo'
    | 'blue'
    | 'green'
    | 'amber'
    | 'purple'
    | 'rose';

export type UseAppearanceReturn = {
    readonly primaryTheme: PrimaryTheme;
    readonly updatePrimaryTheme: (theme: PrimaryTheme) => void;
};

const listeners = new Set<() => void>();
let currentPrimaryTheme: PrimaryTheme = 'navy';

const getStoredPrimaryTheme = (): PrimaryTheme => {
    if (typeof window === 'undefined') {
        return 'navy';
    }

    return (localStorage.getItem('primaryTheme') as PrimaryTheme) || 'navy';
};

const applyPrimaryTheme = (theme: PrimaryTheme): void => {
    if (typeof document === 'undefined') {
        return;
    }

    document.documentElement.setAttribute('data-theme-primary', theme);
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    return () => listeners.delete(callback);
};

const notify = (): void => listeners.forEach((listener) => listener());

export function initializeTheme(): void {
    if (typeof window === 'undefined') {
        return;
    }

    currentPrimaryTheme = getStoredPrimaryTheme();
    applyPrimaryTheme(currentPrimaryTheme);
}

export function useAppearance(): UseAppearanceReturn {
    const primaryTheme: PrimaryTheme = useSyncExternalStore(
        subscribe,
        () => currentPrimaryTheme,
        () => 'navy',
    );

    const updatePrimaryTheme = (theme: PrimaryTheme): void => {
        currentPrimaryTheme = theme;
        localStorage.setItem('primaryTheme', theme);
        applyPrimaryTheme(theme);
        notify();
    };

    return { primaryTheme, updatePrimaryTheme } as const;
}
