import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import type { Extensions } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

import { ImageCaret } from './ImageCaret';
import { ResizableImage } from './ResizableImage';
import { ResizableTable } from './ResizableTable';

/**
 * Builds the extension set shared by every RichTextEditor instance. Kept in
 * one place so every field (specifications, descriptions, CMS content, ...)
 * gets identical formatting capabilities and serialized HTML shape.
 *
 * Strikethrough, code blocks, horizontal rules, blockquotes, and links are
 * disabled — there's no toolbar control for them (removed as unused).
 */
export function createEditorExtensions(placeholder?: string): Extensions {
    return [
        StarterKit.configure({
            heading: { levels: [1, 2, 3, 4, 5, 6] },
            strike: false,
            codeBlock: false,
            horizontalRule: false,
            blockquote: false,
        }),
        Underline,
        Superscript,
        Subscript,
        TextAlign.configure({
            types: ['heading', 'paragraph'],
        }),
        TaskList,
        TaskItem.configure({ nested: true }),
        ResizableImage.configure({
            HTMLAttributes: {
                class: 'rte-image',
            },
        }),
        ImageCaret,
        ResizableTable.configure({ resizable: true }),
        TableRow,
        TableHeader,
        TableCell,
        Placeholder.configure({
            placeholder: placeholder ?? 'Start writing…',
        }),
    ];
}
