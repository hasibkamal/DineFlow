import type { Editor } from '@tiptap/react';
import { Image as ImageIcon } from 'lucide-react';
import { useRef } from 'react';

import { ToolbarButton } from './ToolbarButton';

interface ImageUploadButtonProps {
    editor: Editor;
    disabled?: boolean;
    /** Reports a rejected (oversized) pick; called with `null` once a valid one is inserted. */
    onImageError?: (message: string | null) => void;
}

/**
 * An embedded image is stored as a base64 data URL inline in the field's own
 * HTML (there's no media upload endpoint, see below), so an oversized picture
 * bloats that HTML directly. Reject it here before it's even read, rather
 * than letting it silently balloon the field.
 */
const MAX_EMBEDDED_IMAGE_BYTES = 2 * 1024 * 1024;

/**
 * Clicking this opens the device's file picker directly — no URL field, no
 * dropdown. The chosen file is embedded as a data URL since there's no media
 * upload endpoint to hand a real file to.
 *
 * Insertion is anchored to the *end* of the current selection rather than
 * replacing it: with an image selected, `setImage` would swap that image out,
 * which makes "put a second picture next to this one" impossible.
 */
export function ImageUploadButton({
    editor,
    disabled,
    onImageError,
}: ImageUploadButtonProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <>
            <ToolbarButton
                label="Insert image"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
            >
                <ImageIcon className="size-4" />
            </ToolbarButton>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';

                    if (!file) {
                        return;
                    }

                    if (file.size > MAX_EMBEDDED_IMAGE_BYTES) {
                        onImageError?.(
                            `Image must be ${Math.round(MAX_EMBEDDED_IMAGE_BYTES / (1024 * 1024))} MB or smaller.`,
                        );

                        return;
                    }

                    onImageError?.(null);

                    const reader = new FileReader();

                    reader.onload = () => {
                        if (typeof reader.result === 'string') {
                            editor
                                .chain()
                                .focus()
                                .insertContentAt(editor.state.selection.to, {
                                    type: 'image',
                                    attrs: { src: reader.result },
                                })
                                .run();
                        }
                    };

                    reader.readAsDataURL(file);
                }}
            />
        </>
    );
}
