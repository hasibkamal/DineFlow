import { dishArt } from '../composables/art';

/** A product photo when there is one, otherwise a drawn dish. */
export function Dish({ photo, art }: { photo?: string | null; art: string }) {
    if (photo) {
        return <img className="dish" src={photo} alt="" loading="lazy" />;
    }

    // The SVG is generated from the fixed shapes and colours in art.ts, never from user input.
    return (
        <span
            className="dish"
            dangerouslySetInnerHTML={{ __html: dishArt(art) }}
        />
    );
}
