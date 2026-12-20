import { useEditor } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import { useEffect, useRef } from 'react';

import { createEditorExtensions } from './extensions';

interface UseRichTextEditorOptions {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

/**
 * Owns the Tiptap editor instance and keeps it in sync with a controlled
 * `value`/`onChange` pair, separate from the toolbar/markup that renders it.
 */
export function useRichTextEditor({
    value,
    onChange,
    placeholder,
    disabled,
}: UseRichTextEditorOptions): Editor | null {
    // Set whenever a `value` change originated from the editor's own
    // `onUpdate` (typing, toggling a mark, undo/redo, ...), so the sync
    // effect below never calls `setContent` for it. Comparing serialized
    // HTML strings instead of tracking origin is fragile — a transient
    // mismatch made the sync effect re-apply a stale value right after a
    // formatting change, which both reverted the change and reset the
    // undo/redo history on every keystroke.
    const isInternalUpdate = useRef(false);

    const editor = useEditor({
        // This app renders pages via Inertia SSR; Tiptap can't render its
        // content during that server pass, so defer the initial render to
        // the client to avoid a hydration mismatch.
        immediatelyRender: false,
        extensions: createEditorExtensions(placeholder),
        content: value,
        editable: !disabled,
        editorProps: {
            attributes: {
                class: 'rte-content focus:outline-none',
            },
        },
        onUpdate: ({ editor: currentEditor }) => {
            isInternalUpdate.current = true;
            onChange(currentEditor.getHTML());
        },
    });

    // Push external value changes (loading a record, resetting the form)
    // into the editor without fighting the user's own typing/formatting.
    useEffect(() => {
        if (!editor) {
            return;
        }

        if (isInternalUpdate.current) {
            isInternalUpdate.current = false;

            return;
        }

        if (editor.getHTML() === value) {
            return;
        }

        editor.commands.setContent(value, false);
    }, [editor, value]);

    useEffect(() => {
        if (!editor) {
            return;
        }

        editor.setEditable(!disabled);
    }, [editor, disabled]);

    return editor;
}
