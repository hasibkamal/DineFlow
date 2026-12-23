import type { CSSProperties, PointerEvent } from 'react';
import { useRef, useState } from 'react';

interface Slot {
    x: number;
    y: number;
    w: number;
    h: number;
}

interface DragState {
    from: number;
    to: number;
    startX: number;
    startY: number;
    dx: number;
    dy: number;
    slots: Slot[];
}

/** The ids with the one at `from` moved to `to`. */
export const moveId = (ids: number[], from: number, to: number): number[] => {
    const next = [...ids];
    const [moved] = next.splice(from, 1);

    next.splice(to, 0, moved);

    return next;
};

/**
 * Drag-and-drop sorting of a list or a grid, with the mouse or by touch.
 *
 * The item is picked up by its handle and follows the pointer; it lands on the place whose
 * centre is nearest, and the other items slide into their new places. Nothing changes until
 * the item is dropped, when `onDrop` gets the ids in their new order.
 */
export function useDragSort({
    ids,
    onDrop,
    disabled = false,
}: {
    ids: number[];
    onDrop: (ids: number[]) => void;
    disabled?: boolean;
}) {
    const [drag, setDrag] = useState<DragState | null>(null);
    const items = useRef(new Map<number, HTMLElement>());

    const start = (event: PointerEvent<HTMLElement>, from: number) => {
        if (disabled || event.button !== 0) {
            return;
        }

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);

        setDrag({
            from,
            to: from,
            startX: event.clientX,
            startY: event.clientY,
            dx: 0,
            dy: 0,
            slots: ids.map((id) => {
                const box = items.current.get(id)?.getBoundingClientRect();

                return {
                    x: box?.left ?? 0,
                    y: box?.top ?? 0,
                    w: box?.width ?? 0,
                    h: box?.height ?? 0,
                };
            }),
        });
    };

    const move = (event: PointerEvent<HTMLElement>) => {
        if (!drag) {
            return;
        }

        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        const own = drag.slots[drag.from];
        const cx = own.x + own.w / 2 + dx;
        const cy = own.y + own.h / 2 + dy;
        let to = drag.from;
        let best = Infinity;

        drag.slots.forEach((slot, i) => {
            const distance = Math.hypot(
                slot.x + slot.w / 2 - cx,
                slot.y + slot.h / 2 - cy,
            );

            if (distance < best) {
                best = distance;
                to = i;
            }
        });

        setDrag({ ...drag, dx, dy, to });
    };

    const end = () => {
        if (!drag) {
            return;
        }

        setDrag(null);

        if (drag.from !== drag.to) {
            onDrop(moveId(ids, drag.from, drag.to));
        }
    };

    /** Where the item at `index` is drawn while another one is dragged. */
    const style = (index: number): CSSProperties | undefined => {
        if (!drag) {
            return undefined;
        }

        if (index === drag.from) {
            return { transform: `translate(${drag.dx}px, ${drag.dy}px)` };
        }

        const order = moveId(
            drag.slots.map((_, i) => i),
            drag.from,
            drag.to,
        );
        const here = drag.slots[index];
        const there = drag.slots[order.indexOf(index)];

        return {
            transform: `translate(${there.x - here.x}px, ${there.y - here.y}px)`,
        };
    };

    return {
        /** Is something being dragged right now. */
        active: drag !== null,
        /** Is the item at `index` the one being dragged. */
        isDragged: (index: number) => drag?.from === index,
        style,
        /** The ref for each sortable item, to measure where it is. */
        itemRef: (id: number) => (element: HTMLElement | null) => {
            if (element) {
                items.current.set(id, element);
            } else {
                items.current.delete(id);
            }
        },
        /** The pointer handlers for the drag handle of the item at `index`. */
        handle: (index: number) => ({
            onPointerDown: (event: PointerEvent<HTMLElement>) =>
                start(event, index),
            onPointerMove: move,
            onPointerUp: end,
            onPointerCancel: () => setDrag(null),
        }),
    };
}
