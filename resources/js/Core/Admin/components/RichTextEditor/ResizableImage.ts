import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer } from '@tiptap/react';

import { ImageNodeView } from './ImageNodeView';

/**
 * Inline, resizable variant of Tiptap's Image node.
 *
 * `inline: true` is what puts the caret immediately after an inserted image —
 * at its bottom-right corner — so there is a visible place to keep typing or
 * press Enter to move past it. It also lets two images share one paragraph, so
 * once they're narrowed enough to fit they sit side by side.
 *
 * `allowBase64` is required because `ImageUploadButton` embeds picked files as
 * data URLs: the stock parse rule (`img[src]:not([src^="data:"])`) drops every
 * one of them whenever the HTML is parsed back in — loading a saved record
 * into an edit form, pasting, restoring content.
 */
export const ResizableImage = Image.extend({
    addOptions() {
        return {
            ...this.parent?.(),
            inline: true,
            allowBase64: true,
        };
    },

    addAttributes() {
        return {
            ...this.parent?.(),
            /**
             * Serialized as an inline `style` width (a percentage once the
             * user has dragged a grip) so the size survives in the stored HTML
             * without depending on any editor stylesheet being present.
             */
            width: {
                default: null,
                parseHTML: (element) => {
                    const styleWidth = element.style.width;

                    if (styleWidth) {
                        return styleWidth;
                    }

                    const attributeWidth = element.getAttribute('width');

                    if (!attributeWidth) {
                        return null;
                    }

                    return /^\d+$/.test(attributeWidth)
                        ? `${attributeWidth}px`
                        : attributeWidth;
                },
                renderHTML: (attributes) =>
                    attributes.width
                        ? { style: `width: ${attributes.width}` }
                        : {},
            },
        };
    },

    addNodeView() {
        return ReactNodeViewRenderer(ImageNodeView);
    },
});
