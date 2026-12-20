import type { NavigationTree } from '@/Core/Admin/navigation';

/** Every link item in a (filtered) navigation tree, groups flattened. */
export function navItems(nav: NavigationTree[]): NavigationTree[] {
    return nav.flatMap((item) =>
        item.childs ? navItems(item.childs) : item.path ? [item] : [],
    );
}

/**
 * The one item that best matches the current URL: its path is the current
 * path or a parent of it, and every query value it names is set the same.
 * More query values, then a longer path, win.
 */
export function activeNavItem(
    nav: NavigationTree[],
    url: string,
): NavigationTree | undefined {
    const current = new URL(url, 'http://localhost');
    let best: { item: NavigationTree; score: number } | undefined;

    for (const item of navItems(nav)) {
        const target = new URL(item.path!, 'http://localhost');
        const pathMatches =
            current.pathname === target.pathname ||
            current.pathname.startsWith(target.pathname + '/');
        const params = [...target.searchParams];
        const queryMatches = params.every(
            ([key, value]) => current.searchParams.get(key) === value,
        );

        if (!pathMatches || !queryMatches) {
            continue;
        }

        const score = params.length * 1000 + target.pathname.length;

        if (!best || score > best.score) {
            best = { item, score };
        }
    }

    return best?.item;
}
