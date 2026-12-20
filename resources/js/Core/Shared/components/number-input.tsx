import type { ChangeEvent, ComponentProps } from 'react';
import { Input } from '@/Core/Shared/components/input';

/**
 * Which characters the field accepts:
 * - `integer` — digits only (quantities, sort orders, day counts).
 * - `decimal` — digits plus a single decimal point (prices, amounts, weights).
 * - `phone` — digits plus the punctuation phone numbers are written with: a
 *   leading `+` country-code prefix, spaces, dashes and parentheses.
 */
export type NumberInputMode = 'integer' | 'decimal' | 'phone';

const KEYBOARD: Record<NumberInputMode, 'numeric' | 'decimal' | 'tel'> = {
    integer: 'numeric',
    decimal: 'decimal',
    phone: 'tel',
};

function sanitize(value: string, mode: NumberInputMode): string {
    if (mode === 'phone') {
        const cleaned = value.replace(/[^\d\s()+-]/g, '');
        const prefix = /^\s*\+/.exec(cleaned)?.[0] ?? '';

        // A `+` only means anything as the country-code prefix, which a pasted
        // number can carry in behind some leading whitespace.
        return prefix + cleaned.slice(prefix.length).replace(/\+/g, '');
    }

    const digits = value.replace(mode === 'decimal' ? /[^\d.]/g : /\D/g, '');

    if (mode === 'integer') {
        return digits;
    }

    const [whole, ...fraction] = digits.split('.');

    return fraction.length > 0 ? `${whole}.${fraction.join('')}` : whole;
}

export interface NumberInputProps extends Omit<
    ComponentProps<'input'>,
    'type' | 'inputMode'
> {
    /** Defaults to digits only. */
    mode?: NumberInputMode;
    /**
     * Render a bare `<input>` instead of the shared styled `Input`, for forms
     * that bring their own field classes (the module-local `TextField`s).
     */
    unstyled?: boolean;
}

/**
 * Text field that only ever holds a number. Characters outside `mode` are
 * stripped as they are typed or pasted, so callers read `event.target.value`
 * exactly as they would from a plain input — controlled or uncontrolled.
 *
 * Preferred over `<input type="number">`, which still accepts `e`, `+` and `-`
 * as text, reports an empty value for anything it fails to parse (so the
 * rejected text never reaches validation), and edits the value on scroll
 * through its spinner.
 */
export function NumberInput({
    mode = 'integer',
    unstyled = false,
    onChange,
    ...props
}: NumberInputProps) {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const field = event.target;
        const sanitized = sanitize(field.value, mode);

        // Written straight to the DOM node: when the sanitized value matches
        // what the caller already holds, nothing re-renders to undo the
        // rejected keystroke, so React would leave it on screen. Rewriting the
        // value moves the caret to the end, so it is put back where it was.
        if (sanitized !== field.value) {
            const caret =
                (field.selectionStart ?? sanitized.length) -
                (field.value.length - sanitized.length);

            field.value = sanitized;
            field.setSelectionRange(caret, caret);
        }

        onChange?.(event);
    };

    const inputProps: ComponentProps<'input'> = {
        ...props,
        type: mode === 'phone' ? 'tel' : 'text',
        inputMode: KEYBOARD[mode],
        onChange: handleChange,
    };

    return unstyled ? <input {...inputProps} /> : <Input {...inputProps} />;
}
