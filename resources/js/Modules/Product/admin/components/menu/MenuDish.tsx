import clsx from 'clsx';

import { artFor, dishArt } from '@/Modules/CMS/frontend/composables/art';

interface MenuDishProps {
    /** Uploaded photo URL; when present it is shown instead of the drawing. */
    photo?: string | null;
    /** Stored illustration spec, e.g. "curry:#C8641F:meat". */
    art?: string | null;
    /** Names to pick an illustration from when there is no stored spec. */
    names?: (string | null | undefined)[];
    className?: string;
}

/** A menu item's or category's picture: its photo, or the dish drawing the staff screen uses. */
export function MenuDish({ photo, art, names = [], className }: MenuDishProps) {
    if (photo) {
        return (
            <img
                src={photo}
                alt=""
                loading="lazy"
                className={clsx('block object-cover', className)}
            />
        );
    }

    // The SVG is built from the fixed shapes in art.ts, never from user input.
    return (
        <span
            aria-hidden="true"
            className={clsx('block [&>svg]:block [&>svg]:size-full', className)}
            dangerouslySetInnerHTML={{
                __html: dishArt(art || artFor(...names)),
            }}
        />
    );
}
