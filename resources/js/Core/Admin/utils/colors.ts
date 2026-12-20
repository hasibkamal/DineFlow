export const COLORS = [
    'neutral',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
] as const;

export type ColorType = (typeof COLORS)[number];

const THIS_CLASS: Record<Exclude<ColorType, 'neutral'>, string> = {
    primary: 'this:primary',
    secondary: 'this:secondary',
    info: 'this:info',
    success: 'this:success',
    warning: 'this:warning',
    error: 'this:error',
};

/** Maps a semantic color to the `this:<color>` class that wires up the `--color-this*` CSS variables. */
export function setThisClass(color: Exclude<ColorType, 'neutral'>): string {
    return THIS_CLASS[color];
}

/** Deterministically derives a semantic color from text (e.g. for avatar initials). */
export function colorFromText(text: string): ColorType {
    const lastChar = text.charAt(text.length - 1);
    const charCode = lastChar.toLowerCase().charCodeAt(0) || 0;
    const index = charCode % COLORS.length;

    return COLORS[index];
}
