import { Extension } from '@tiptap/core';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

const imageCaretKey = new PluginKey('rteImageCaret');

/** True when this textblock has an image on one of its lines. */
function containsImage(parent: ProseMirrorNode) {
    let found = false;

    parent.forEach((child) => {
        if (child.type.name === 'image') {
            found = true;
        }
    });

    return found;
}

/**
 * Draws the text caret for any paragraph containing an image, replacing the
 * browser's own.
 *
 * A browser sizes its caret from the line it sits on, and a line holding a
 * picture is as tall as that picture — so the native caret next to an image is
 * a hairline the full height of the photo. Nothing in CSS changes that:
 * `vertical-align`, styling ProseMirror's caret-anchor element, and pinning the
 * picture out of flow were all measured and none of them move it. Taking the
 * image out of the line entirely (floating it) does shrink the caret, but then
 * the neighbouring line starts at the float's *top* edge and the caret lands in
 * the wrong corner.
 *
 * So the caret is drawn here instead, the same way Google Docs does it. The
 * widget is an ordinary inline-block on the line, which means the browser
 * positions it — no coordinate math, no scroll or resize tracking — while its
 * height stays one line and its baseline alignment puts it flush with the
 * picture's bottom edge. The native caret is hidden in these paragraphs by
 * `caret-color: transparent` in the editor stylesheet.
 */
export const ImageCaret = Extension.create({
    name: 'imageCaret',

    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: imageCaretKey,
                props: {
                    decorations(state) {
                        const { selection } = state;

                        if (
                            !selection.empty ||
                            !containsImage(selection.$head.parent)
                        ) {
                            return null;
                        }

                        return DecorationSet.create(state.doc, [
                            Decoration.widget(
                                selection.head,
                                () => {
                                    const caret =
                                        document.createElement('span');
                                    caret.className = 'rte-caret';
                                    caret.setAttribute('aria-hidden', 'true');

                                    return caret;
                                },
                                {
                                    // Redrawn per position so the caret moves
                                    // with the selection rather than being
                                    // reused in place.
                                    key: `rte-caret-${selection.head}`,
                                    side: 0,
                                    ignoreSelection: true,
                                    marks: [],
                                },
                            ),
                        ]);
                    },
                },
            }),
        ];
    },
});
