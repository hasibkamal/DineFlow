import { useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import clsx from 'clsx';
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    CheckSquare,
    Italic,
    List,
    ListOrdered,
    Redo2,
    Subscript as SubscriptIcon,
    Superscript as SuperscriptIcon,
    Underline as UnderlineIcon,
    Undo2,
} from 'lucide-react';

import { HeadingDropdown } from './HeadingDropdown';
import { ImageUploadButton } from './ImageUploadButton';
import { SymbolPicker } from './SymbolPicker';
import { TablePicker } from './TablePicker';
import { ToolbarButton, ToolbarSeparator } from './ToolbarButton';

interface EditorToolbarProps {
    editor: Editor | null;
    disabled?: boolean;
    onImageError?: (message: string | null) => void;
}

/**
 * Sticky toolbar driving every formatting action; renders nothing until the
 * editor mounts. Active/can-undo state is read through `useEditorState` —
 * calling `editor.isActive()`/`editor.can()` directly in JSX only reflects
 * whatever the state was when this component happened to last render, which
 * isn't reliably on every transaction. `useEditorState` subscribes this
 * component directly to the editor so it re-renders deterministically.
 */
export function EditorToolbar({
    editor,
    disabled,
    onImageError,
}: EditorToolbarProps) {
    const editorState = useEditorState({
        editor,
        selector: ({ editor: currentEditor }) => {
            if (!currentEditor) {
                return null;
            }

            return {
                canUndo: currentEditor.can().undo(),
                canRedo: currentEditor.can().redo(),
                isBold: currentEditor.isActive('bold'),
                isItalic: currentEditor.isActive('italic'),
                isUnderline: currentEditor.isActive('underline'),
                isSuperscript: currentEditor.isActive('superscript'),
                isSubscript: currentEditor.isActive('subscript'),
                isAlignLeft: currentEditor.isActive({ textAlign: 'left' }),
                isAlignCenter: currentEditor.isActive({
                    textAlign: 'center',
                }),
                isAlignRight: currentEditor.isActive({ textAlign: 'right' }),
                isAlignJustify: currentEditor.isActive({
                    textAlign: 'justify',
                }),
                isBulletList: currentEditor.isActive('bulletList'),
                isOrderedList: currentEditor.isActive('orderedList'),
                isTaskList: currentEditor.isActive('taskList'),
                isTable: currentEditor.isActive('table'),
            };
        },
    });

    if (!editor || !editorState) {
        return null;
    }

    const isDisabled = !!disabled || !editor.isEditable;

    return (
        <div
            className={clsx(
                'sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-gray-200 bg-gray-50 p-1.5',
            )}
        >
            <ToolbarButton
                label="Undo"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={isDisabled || !editorState.canUndo}
            >
                <Undo2 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Redo"
                onClick={() => editor.chain().focus().redo().run()}
                disabled={isDisabled || !editorState.canRedo}
            >
                <Redo2 className="size-4" />
            </ToolbarButton>

            <ToolbarSeparator />

            <HeadingDropdown editor={editor} disabled={isDisabled} />

            <ToolbarSeparator />

            <ToolbarButton
                label="Bold"
                active={editorState.isBold}
                onClick={() => editor.chain().focus().toggleBold().run()}
                disabled={isDisabled}
            >
                <Bold className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Italic"
                active={editorState.isItalic}
                onClick={() => editor.chain().focus().toggleItalic().run()}
                disabled={isDisabled}
            >
                <Italic className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Underline"
                active={editorState.isUnderline}
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                disabled={isDisabled}
            >
                <UnderlineIcon className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Superscript"
                active={editorState.isSuperscript}
                onClick={() => editor.chain().focus().toggleSuperscript().run()}
                disabled={isDisabled}
            >
                <SuperscriptIcon className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Subscript"
                active={editorState.isSubscript}
                onClick={() => editor.chain().focus().toggleSubscript().run()}
                disabled={isDisabled}
            >
                <SubscriptIcon className="size-4" />
            </ToolbarButton>

            <ToolbarSeparator />

            <ToolbarButton
                label="Align left"
                active={editorState.isAlignLeft}
                onClick={() =>
                    editor.chain().focus().setTextAlign('left').run()
                }
                disabled={isDisabled}
            >
                <AlignLeft className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Align center"
                active={editorState.isAlignCenter}
                onClick={() =>
                    editor.chain().focus().setTextAlign('center').run()
                }
                disabled={isDisabled}
            >
                <AlignCenter className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Align right"
                active={editorState.isAlignRight}
                onClick={() =>
                    editor.chain().focus().setTextAlign('right').run()
                }
                disabled={isDisabled}
            >
                <AlignRight className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Justify"
                active={editorState.isAlignJustify}
                onClick={() =>
                    editor.chain().focus().setTextAlign('justify').run()
                }
                disabled={isDisabled}
            >
                <AlignJustify className="size-4" />
            </ToolbarButton>

            <ToolbarSeparator />

            <ToolbarButton
                label="Bullet list"
                active={editorState.isBulletList}
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                disabled={isDisabled}
            >
                <List className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Ordered list"
                active={editorState.isOrderedList}
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                disabled={isDisabled}
            >
                <ListOrdered className="size-4" />
            </ToolbarButton>
            <ToolbarButton
                label="Task list"
                active={editorState.isTaskList}
                onClick={() => editor.chain().focus().toggleTaskList().run()}
                disabled={isDisabled}
            >
                <CheckSquare className="size-4" />
            </ToolbarButton>

            <ToolbarSeparator />

            <SymbolPicker editor={editor} disabled={isDisabled} />
            <ImageUploadButton
                editor={editor}
                disabled={isDisabled}
                onImageError={onImageError}
            />
            <TablePicker editor={editor} disabled={isDisabled} />
        </div>
    );
}
