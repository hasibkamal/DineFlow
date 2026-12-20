import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { MenuCategory, MenuItem } from '../types/common';
import type { LineMarks, TicketOptions } from '../types/orders/order';
import type { DraftLine, NoteId } from '../types/tables/table';
import { artFor } from './art';
import { noteName, store, TAKEOUT } from './format';
import type { Lang, TextKey } from './i18n';
import { tr } from './i18n';

interface Toast {
    text: string;
    undo?: () => void;
}

type Drafts = Record<string, DraftLine[]>;

interface CoreProps {
    staff: { name: string };
    categories?: MenuCategory[];
    items?: MenuItem[];
}

/**
 * What every staff page shares: language, ticket options, the clock, the toast, and the
 * served marks and unsent carts this device keeps, which carry over between pages.
 */
export function useStaffCore(props: CoreProps) {
    const [lang, setLang] = useState<Lang>(() => store.get('staff.lang', 'en'));
    useEffect(() => store.set('staff.lang', lang), [lang]);

    const t = useCallback(
        (key: TextKey, values?: Record<string, string | number>) =>
            tr(lang, key, values),
        [lang],
    );
    const sep = lang === 'ja' ? '、' : ', ';
    const mid = lang === 'ja' ? '・' : ', ';

    const [opt, setOpt] = useState<TicketOptions>(() => ({
        paper: 80,
        prices: true,
        ...store.get<Partial<TicketOptions>>('staff.ticket', {}),
    }));
    useEffect(() => store.set('staff.ticket', opt), [opt]);

    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 20000);

        return () => clearInterval(timer);
    }, []);

    const [toast, setToast] = useState<Toast | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );
    const say = (text: string, undo?: () => void) => {
        clearTimeout(toastTimer.current);
        setToast({ text, undo });
        toastTimer.current = setTimeout(
            () => setToast(null),
            undo ? 6000 : 3000,
        );
    };
    const undoToast = () => {
        toast?.undo?.();
        setToast(null);
    };

    const tname = (id: string) =>
        id === TAKEOUT ? t('takeout') : `${t('table')} ${id}`;
    const elapsed = (at: number) => {
        const m = Math.max(0, Math.floor((now - at) / 60000));

        return m < 60
            ? t('mins', { n: m })
            : t('hrs', { h: Math.floor(m / 60), m: m % 60 });
    };

    /* ---------- menu lookups ---------- */
    const categories = useMemo(
        () => props.categories ?? [],
        [props.categories],
    );
    const items = useMemo(() => props.items ?? [], [props.items]);
    const categoryById = useMemo(
        () => new Map(categories.map((c) => [c.id, c])),
        [categories],
    );
    const itemById = useMemo(
        () => new Map(items.map((i) => [i.id, i])),
        [items],
    );
    /** The item's or category's name in the screen language; English when there is no Japanese. */
    const nm = (x: { name: string; name_ja?: string | null }) =>
        lang === 'ja' && x.name_ja ? x.name_ja : x.name;
    const itemArt = (item: MenuItem) =>
        item.art ||
        artFor(item.name, categoryById.get(item.category_id ?? 0)?.name);
    const categoryArt = (category: MenuCategory) =>
        category.art ||
        artFor(
            category.name,
            items.find((i) => i.category_id === category.id)?.name,
        );
    const noteText = (line: { notes: NoteId[]; memo: string }) =>
        [...line.notes.map((n) => noteName(n, lang)), line.memo]
            .filter(Boolean)
            .join(sep);

    /* ---------- served and cancelled marks ---------- */
    const [marks, setMarksState] = useState<LineMarks>(() =>
        store.get('staff.marks', {}),
    );
    const setMarks = (update: (marks: LineMarks) => LineMarks) =>
        setMarksState((m) => {
            const next = update(m);
            store.set('staff.marks', next);

            return next;
        });

    /* ---------- unsent carts, per table ---------- */
    // Saved as they change, so a cart filled from the orders page is waiting on the tables page.
    const [drafts, setDraftsState] = useState<Drafts>(() =>
        store.get('staff.drafts', {}),
    );
    const setTableDraft = (
        table: string,
        update: (lines: DraftLine[]) => DraftLine[],
    ) =>
        setDraftsState((d) => {
            const next = { ...d, [table]: update(d[table] ?? []) };
            store.set('staff.drafts', next);

            return next;
        });
    const draftOf = (id: string) => drafts[id] ?? [];
    const draftQty = (id: string) =>
        draftOf(id).reduce((sum, l) => sum + l.qty, 0);

    const put = (
        table: string,
        itemId: number,
        qty = 1,
        notes: NoteId[] = [],
        memo = '',
    ) =>
        setTableDraft(table, (lines) => {
            const same = lines.findIndex(
                (l) =>
                    l.itemId === itemId &&
                    l.memo === memo &&
                    l.notes.join() === notes.join(),
            );

            if (same >= 0) {
                return lines.map((l, i) =>
                    i === same ? { ...l, qty: l.qty + qty } : l,
                );
            }

            const uid = Math.max(0, ...lines.map((l) => l.uid)) + 1;

            return [...lines, { uid, itemId, qty, notes: [...notes], memo }];
        });

    return {
        staffName: props.staff.name,
        lang,
        setLang,
        t,
        sep,
        mid,
        opt,
        setOpt,
        now,
        setNow,
        toast,
        say,
        undoToast,
        tname,
        elapsed,
        categories,
        items,
        categoryById,
        itemById,
        nm,
        itemArt,
        categoryArt,
        noteText,
        marks,
        setMarks,
        drafts,
        setTableDraft,
        draftOf,
        draftQty,
        put,
    };
}

export type StaffCore = ReturnType<typeof useStaffCore>;
