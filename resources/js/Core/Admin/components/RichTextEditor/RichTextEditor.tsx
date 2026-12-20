import { EditorContent } from '@tiptap/react';
import clsx from 'clsx';
import { useId, useState } from 'react';

import { EditorToolbar } from './EditorToolbar';
import { ImageContextMenu } from './ImageContextMenu';
import { TableContextMenu } from './TableContextMenu';
import type { RichTextEditorProps } from './types';
import { useRichTextEditor } from './useRichTextEditor';

/**
 * Generic, reusable rich text editor for any Core Admin form field —
 * product specifications today, descriptions/CMS content/documentation
 * later. Controlled (`value`/`onChange`), styled to match the rest of the
 * admin form system (rounded-lg borders, primary-600 focus/active states,
 * `text-error` validation messaging).
 */
export function RichTextEditor({
    value,
    onChange,
    placeholder,
    label,
    required,
    disabled,
    error,
    className,
    id,
    minHeight = '12rem',
}: RichTextEditorProps) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    const editor = useRichTextEditor({
        value,
        onChange,
        placeholder,
        disabled,
    });

    // A rejected (oversized) embedded image has no field of its own to
    // report against — it's caught inside the toolbar's image picker — so
    // it's surfaced here, in the same slot as the field's own backend error.
    const [imageError, setImageError] = useState<string | null>(null);
    const displayError = imageError ?? error;

    return (
        <div className={clsx('flex flex-col', className)}>
            {label && (
                <label htmlFor={fieldId} className="text-sm text-gray-800">
                    {label}
                    {required && <span className="ml-0.5 text-error">*</span>}
                </label>
            )}

            <div
                id={fieldId}
                className={clsx(
                    'mt-1.5 overflow-hidden rounded-lg border bg-white transition-colors',
                    displayError
                        ? 'border-error'
                        : 'border-gray-300 focus-within:border-primary-600',
                    disabled && 'cursor-not-allowed opacity-60',
                )}
            >
                <EditorToolbar
                    editor={editor}
                    disabled={disabled}
                    onImageError={setImageError}
                />

                <div
                    className="overflow-y-auto px-3.5 py-3"
                    style={{ minHeight }}
                    onClick={() => editor?.chain().focus().run()}
                >
                    <EditorContent editor={editor} />
                </div>
            </div>

            {editor && <ImageContextMenu editor={editor} />}
            {editor && <TableContextMenu editor={editor} />}

            {displayError && (
                <p className="mt-1 text-xs text-error">{displayError}</p>
            )}
        </div>
    );
}
