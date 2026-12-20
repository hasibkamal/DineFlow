/**
 * Prepares the editor's tables for a read-only page: every column ends up at least as
 * wide as its own longest word, the table stretches into a wide panel, and it scrolls
 * sideways — rather than squeezing — in a narrow one.
 *
 * `table-layout: auto` on every table is what guarantees the first part. The callers'
 * `table-fixed` obeyed the stored widths to the pixel, and those come from the admin
 * editor, whose cells are padded differently. A column stored a few pixels short of its
 * content then broke words a letter at a time on the storefront (`Threa ded`, `Siz e`)
 * and spilled into the next cell on the admin details pages. A table the admin never
 * sized — typically one pasted in — was worse: it carries only Tiptap's placeholder
 * floor of 25px a column, so a phone split its width evenly and a 12-column table got
 * 28px columns. Auto layout keeps the stored widths as the proportions to aim for and
 * gives a column more only when its content needs it.
 *
 * Tiptap also bakes the editor's own pixel width onto a table whose columns were all
 * sized (`style="width: 970px"`). That becomes `min-width`, so the table still refuses
 * to squeeze below the layout the admin authored — the wrapper scrolls instead.
 *
 * Callers pair this with an `!important` `width: 100%` on the table, which is what
 * beats any inline `width` still present; this rewrite is what leaves a floor behind
 * for it to stretch from.
 *
 * The floor stays a pixel length: it replaced a `min-width: max-content` CSS rule that
 * only worked in Blink. Gecko resolves `max-content` on a table's min-width to its
 * unconstrained-size sentinel (measured at 17,895,640px in Firefox 154), so the table
 * scrolled at every viewport width and pushed later columns off screen.
 *
 * Each table is then given a scroll box of its own (`.rte-table-scroll`, styled by the
 * callers), so every table on a page is exactly as wide as the panel and scrolls inside
 * itself. Sharing one scroll box let each table keep its own width instead: two tables
 * under the same heading came out 847px and 799px on a phone and slid out of line as
 * the page was scrolled sideways. It is also how the editor shows them.
 *
 * A string rewrite rather than DOMParser, so it also runs during SSR.
 */
export function tableWidthToMinWidth(html: string): string {
    const sized = html.replace(/<table\b[^>]*>/gi, (tag) => {
        const style = /style="([^"]*)"/i.exec(tag)?.[1] ?? '';
        const floor = style.replace(/(^|;)(\s*)width\s*:/gi, '$1$2min-width:');
        const css = `${floor.trim().replace(/;$/, '')}; table-layout: auto`
            .replace(/^;\s*/, '')
            .trim();

        return /style="/i.test(tag)
            ? tag.replace(/style="[^"]*"/i, () => `style="${css}"`)
            : tag.replace(/^<table\b/i, () => `<table style="${css}"`);
    });

    return wrapTablesInScrollBox(sized);
}

/**
 * Wraps every outermost `<table>` in `<div class="rte-table-scroll">`.
 *
 * Tag depth is counted rather than matching `<table>…</table>` with one lazy regex: a
 * table nested in a cell would end that match at the *inner* `</table>`, splitting the
 * outer table across the wrapper. A nested table needs no box of its own — its cell
 * already carries one.
 */
function wrapTablesInScrollBox(html: string): string {
    const tags = /<\/?table\b[^>]*>/gi;
    let result = '';
    let cursor = 0;
    let depth = 0;
    let start = -1;
    let tag: RegExpExecArray | null;

    while ((tag = tags.exec(html)) !== null) {
        if (tag[0][1] === '/') {
            depth = Math.max(0, depth - 1);

            if (depth === 0 && start >= 0) {
                const end = tag.index + tag[0].length;

                result += `${html.slice(cursor, start)}<div class="rte-table-scroll">${html.slice(start, end)}</div>`;
                cursor = end;
                start = -1;
            }

            continue;
        }

        if (depth === 0) {
            start = tag.index;
        }

        depth += 1;
    }

    return result + html.slice(cursor);
}
