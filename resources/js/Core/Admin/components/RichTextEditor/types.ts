import type { ReactNode } from 'react';

export interface RichTextEditorProps {
    /** Current content as HTML. */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: ReactNode;
    required?: boolean;
    disabled?: boolean;
    error?: string;
    className?: string;
    id?: string;
    /** Minimum height of the editable content area. Defaults to `12rem`. */
    minHeight?: string;
}
