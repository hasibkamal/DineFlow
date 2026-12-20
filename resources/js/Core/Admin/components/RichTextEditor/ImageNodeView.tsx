import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewWrapper } from '@tiptap/react';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';

/** Smallest width a drag is allowed to shrink an image to, in pixels. */
const MIN_WIDTH_PX = 48;

/**
 * The eight grips drawn around a selected image, matching the corner + edge
 * midpoint arrangement people know from Google Docs.
 *
 * `horizontalDirection`/`verticalDirection` are the signs applied to the
 * pointer's travel along each axis: dragging a west-side grip left grows the
 * image, dragging an east-side grip left shrinks it, and so on. Grips with no
 * horizontal component (`n`/`s`) drive the width off vertical travel instead,
 * so every grip keeps the aspect ratio rather than squashing the picture.
 */
const RESIZE_GRIPS = [
    {
        position: 'nw',
        horizontalDirection: -1,
        verticalDirection: -1,
        className: '-top-1 -left-1 cursor-nwse-resize',
    },
    {
        position: 'n',
        horizontalDirection: 0,
        verticalDirection: -1,
        className: '-top-1 left-1/2 -translate-x-1/2 cursor-ns-resize',
    },
    {
        position: 'ne',
        horizontalDirection: 1,
        verticalDirection: -1,
        className: '-top-1 -right-1 cursor-nesw-resize',
    },
    {
        position: 'w',
        horizontalDirection: -1,
        verticalDirection: 0,
        className: 'top-1/2 -left-1 -translate-y-1/2 cursor-ew-resize',
    },
    {
        position: 'e',
        horizontalDirection: 1,
        verticalDirection: 0,
        className: 'top-1/2 -right-1 -translate-y-1/2 cursor-ew-resize',
    },
    {
        position: 'sw',
        horizontalDirection: -1,
        verticalDirection: 1,
        className: '-bottom-1 -left-1 cursor-nesw-resize',
    },
    {
        position: 's',
        horizontalDirection: 0,
        verticalDirection: 1,
        className: '-bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize',
    },
    {
        position: 'se',
        horizontalDirection: 1,
        verticalDirection: 1,
        className: '-right-1 -bottom-1 cursor-nwse-resize',
    },
] as const;

type ResizeGrip = (typeof RESIZE_GRIPS)[number];

function findGrip(position: string | undefined): ResizeGrip | undefined {
    return RESIZE_GRIPS.find((grip) => grip.position === position);
}

function clampWidth(width: number, maxWidth: number) {
    return Math.min(Math.max(width, MIN_WIDTH_PX), maxWidth);
}

/**
 * Content-box width of the block the image sits in — the paragraph normally,
 * the cell when the image is inside a table. That's the box a percentage width
 * resolves against, so it's also what the committed percentage has to be
 * measured from; using the editor's own width instead would make an image
 * inside a narrow cell jump the moment the drag ended.
 */
function measureContainingBlockWidth(frame: HTMLElement) {
    let block = frame.parentElement;

    while (block && getComputedStyle(block).display === 'inline') {
        block = block.parentElement;
    }

    if (!block) {
        return 0;
    }

    const { paddingLeft, paddingRight } = getComputedStyle(block);

    return (
        block.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
    );
}

/**
 * Node view for `ResizableImage`: the image itself plus the eight grips that
 * drag its width, and a ring while the node is selected.
 *
 * The grips listen for native pointer events rather than React's synthetic
 * ones. React delegates from the application root, which sits *above* the
 * ProseMirror element, so a React `onPointerDown` only fires after ProseMirror
 * has already turned the press into a node selection/drag. A native listener
 * on this element runs first, so `stopPropagation()` here actually keeps the
 * press away from ProseMirror. `preventDefault()` on `pointerdown` also
 * suppresses the compatibility `mousedown`, which is what would otherwise kick
 * off an HTML5 image drag mid-resize.
 */
export function ImageNodeView({
    node,
    editor,
    selected,
    updateAttributes,
}: ReactNodeViewProps<HTMLSpanElement>) {
    const frameRef = useRef<HTMLSpanElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const [draggedWidth, setDraggedWidth] = useState<number | null>(null);

    useEffect(() => {
        const frame = frameRef.current;

        if (!frame) {
            return;
        }

        let activePointerId: number | null = null;
        let activeGrip: ResizeGrip | undefined;
        let startX = 0;
        let startY = 0;
        let startWidth = 0;
        let aspectRatio = 1;
        let availableWidth = 0;
        let currentWidth = 0;

        const endDrag = (pointerId: number) => {
            if (frame.hasPointerCapture(pointerId)) {
                frame.releasePointerCapture(pointerId);
            }

            activePointerId = null;
            activeGrip = undefined;
            setDraggedWidth(null);
        };

        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as HTMLElement | null;
            const gripElement = target?.closest<HTMLElement>(
                '[data-rte-resize-grip]',
            );
            const grip = findGrip(gripElement?.dataset.rteResizeGrip);
            const image = imageRef.current;

            if (
                !grip ||
                !image ||
                !editor.isEditable ||
                event.button !== 0 ||
                activePointerId !== null
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const bounds = image.getBoundingClientRect();

            activePointerId = event.pointerId;
            activeGrip = grip;
            startX = event.clientX;
            startY = event.clientY;
            startWidth = bounds.width;
            aspectRatio = bounds.height ? bounds.width / bounds.height : 1;
            availableWidth =
                measureContainingBlockWidth(frame) ||
                editor.view.dom.clientWidth ||
                startWidth;
            currentWidth = startWidth;

            frame.setPointerCapture(activePointerId);
            setDraggedWidth(startWidth);
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (activePointerId !== event.pointerId || !activeGrip) {
                return;
            }

            const { horizontalDirection, verticalDirection } = activeGrip;

            // Corner and side grips read horizontal travel directly; the top
            // and bottom grips have no horizontal component, so their vertical
            // travel is converted through the aspect ratio instead.
            const widthDelta = horizontalDirection
                ? (event.clientX - startX) * horizontalDirection
                : (event.clientY - startY) * verticalDirection * aspectRatio;

            currentWidth = clampWidth(startWidth + widthDelta, availableWidth);

            setDraggedWidth(currentWidth);
        };

        const handlePointerUp = (event: PointerEvent) => {
            if (activePointerId !== event.pointerId) {
                return;
            }

            const finalWidth = currentWidth;

            endDrag(event.pointerId);

            if (!availableWidth) {
                return;
            }

            // Stored as a percentage of the containing block rather than as
            // pixels, so the saved HTML keeps its proportions in whatever
            // container renders it later — and so two images left at ~50% keep
            // sitting side by side instead of wrapping.
            const percentage =
                Math.round((finalWidth / availableWidth) * 1000) / 10;

            updateAttributes({ width: `${Math.min(percentage, 100)}%` });
        };

        const handlePointerCancel = (event: PointerEvent) => {
            if (activePointerId !== event.pointerId) {
                return;
            }

            endDrag(event.pointerId);
        };

        frame.addEventListener('pointerdown', handlePointerDown);
        frame.addEventListener('pointermove', handlePointerMove);
        frame.addEventListener('pointerup', handlePointerUp);
        frame.addEventListener('pointercancel', handlePointerCancel);

        return () => {
            frame.removeEventListener('pointerdown', handlePointerDown);
            frame.removeEventListener('pointermove', handlePointerMove);
            frame.removeEventListener('pointerup', handlePointerUp);
            frame.removeEventListener('pointercancel', handlePointerCancel);
        };
    }, [editor, updateAttributes]);

    const isResizing = draggedWidth !== null;
    const width = isResizing
        ? `${Math.round(draggedWidth)}px`
        : ((node.attrs.width as string | null) ?? undefined);

    return (
        <NodeViewWrapper
            as="span"
            ref={frameRef}
            style={width ? { width } : undefined}
            // Inline-block on the text baseline: the picture's bottom edge
            // lands on the line's baseline, which is what puts the caret in the
            // bottom-right corner. `leading-0` collapses the strut inside so
            // the box is exactly the picture's height.
            className={clsx(
                'group relative inline-block max-w-full touch-none align-baseline leading-0',
                (selected || isResizing) &&
                    'rounded-lg ring-2 ring-primary-600',
            )}
        >
            <img
                ref={imageRef}
                src={node.attrs.src as string}
                alt={(node.attrs.alt as string | null) ?? ''}
                title={(node.attrs.title as string | null) ?? undefined}
                style={width ? { width: '100%' } : undefined}
                className="rte-image"
                data-drag-handle
            />

            {editor.isEditable &&
                RESIZE_GRIPS.map((grip) => (
                    <span
                        key={grip.position}
                        aria-hidden="true"
                        data-rte-resize-grip={grip.position}
                        className={clsx(
                            'absolute size-2 rounded-xs border border-white bg-primary-600 shadow-sm transition-opacity',
                            selected || isResizing
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100',
                            grip.className,
                        )}
                    />
                ))}
        </NodeViewWrapper>
    );
}
