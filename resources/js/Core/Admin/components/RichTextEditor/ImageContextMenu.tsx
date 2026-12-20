import { NodeSelection } from '@tiptap/pm/state';
import type { Editor } from '@tiptap/react';
import clsx from 'clsx';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ImageContextMenuProps {
    editor: Editor;
}

/**
 * Right-click menu for images, matching `TableContextMenu`'s behaviour and
 * styling.
 *
 * The listener runs in the capture phase and stops the event outright once it
 * has claimed it, so an image sitting inside a table cell opens this menu
 * rather than both this and the table's — `TableContextMenu` listens on the
 * same element during the bubble phase.
 */
export function ImageContextMenu({ editor }: ImageContextMenuProps) {
    const [position, setPosition] = useState<{ x: number; y: number } | null>(
        null,
    );

    useEffect(() => {
        const dom = editor.view.dom;

        const handleContextMenu = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            const nodeView = target?.closest('.node-image');

            if (!nodeView) {
                return;
            }

            // Match the clicked node view against the document rather than
            // asking for the position under the pointer: `posAtCoords` reads
            // the caret position, which over a `contenteditable="false"` node
            // view resolves to the surrounding paragraph instead of the image,
            // leaving the browser's own image menu to open.
            const { state } = editor.view;
            let imagePos = -1;

            state.doc.descendants((node, pos) => {
                if (imagePos >= 0) {
                    return false;
                }

                if (
                    node.type.name === 'image' &&
                    editor.view.nodeDOM(pos) === nodeView
                ) {
                    imagePos = pos;

                    return false;
                }

                return true;
            });

            if (imagePos < 0) {
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();

            // Select the image so the action has an unambiguous target and the
            // picture visibly shows as the thing about to be deleted.
            editor.view.dispatch(
                state.tr.setSelection(
                    NodeSelection.create(state.doc, imagePos),
                ),
            );

            setPosition({ x: event.clientX, y: event.clientY });
        };

        dom.addEventListener('contextmenu', handleContextMenu, true);

        return () => {
            dom.removeEventListener('contextmenu', handleContextMenu, true);
        };
    }, [editor]);

    useEffect(() => {
        if (!position) {
            return;
        }

        const close = () => setPosition(null);
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                close();
            }
        };

        window.addEventListener('mousedown', close);
        window.addEventListener('resize', close);
        window.addEventListener('keydown', onKeyDown);

        return () => {
            window.removeEventListener('mousedown', close);
            window.removeEventListener('resize', close);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [position]);

    if (!position) {
        return null;
    }

    return createPortal(
        <div
            className="fixed z-100 w-56 rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg shadow-gray-200/50"
            style={{ top: position.y, left: position.x }}
            onMouseDown={(event) => event.stopPropagation()}
        >
            <p className="px-3 pt-1 pb-2 text-xs font-semibold text-gray-500">
                Image Actions
            </p>

            <button
                type="button"
                onClick={() => {
                    editor.chain().focus().deleteSelection().run();
                    setPosition(null);
                }}
                className={clsx(
                    'flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm transition-colors',
                    'cursor-pointer text-error hover:bg-error/10',
                )}
            >
                <span className="flex size-4 shrink-0 items-center justify-center">
                    <Trash2 className="size-4" />
                </span>
                <span>Delete Image</span>
            </button>
        </div>,
        document.body,
    );
}
