import { router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { index as tablesIndex } from '@/routes/cms/tables';

import type { MenuItem } from '../../types/common';
import type { RoundLine } from '../../types/orders/order';
import type {
    DraftLine,
    NoteId,
    StaffTable,
    TablesPageProps,
} from '../../types/tables/table';
import { HEAT, isDrinkLike, NOTES, norm, TAKEOUT, TIMING } from '../format';
import {
    left,
    orderQty,
    orderSum,
    roundState,
    toRounds,
} from '../orders/rounds';
import { useRoundDialogs } from '../orders/useRoundDialogs';
import { useStaffCore } from '../useStaffCore';

type TableFilter = 'all' | 'empty' | 'occupied';

interface NoteBox {
    uid: number;
    item: MenuItem;
    notes: NoteId[];
    memo: string;
}

/** The tables board and, when ?table= is set, that table's order screen. */
export function useTablesPage(props: TablesPageProps) {
    const core = useStaffCore(props);
    const { t, itemById, draftOf, draftQty, setTableDraft, put, say } = core;

    const tables: StaffTable[] = useMemo(
        () => [
            ...props.tables.map((x) => ({ id: x.id, takeout: false })),
            { id: TAKEOUT, takeout: true },
        ],
        [props.tables],
    );
    const rounds = useMemo(
        () => toRounds(props.rounds, core.marks, itemById, core.lang),
        [props.rounds, core.marks, itemById, core.lang],
    );
    /** Rounds of the table's running order, oldest first. */
    const liveRoundsOf = (id: string) =>
        rounds.filter((o) => o.table === id && o.open);

    /* ---------- board ---------- */
    const board = tables.map((x) => {
        const live = liveRoundsOf(x.id).filter((o) => orderQty(o) > 0);

        return {
            ...x,
            draft: draftQty(x.id),
            state: (live.length ? 'occupied' : 'empty') as 'occupied' | 'empty',
            since: live.length ? Math.min(...live.map((o) => o.at)) : 0,
            sum: live.reduce((sum, o) => sum + orderSum(o), 0),
            waiting: live.reduce(
                (sum, o) =>
                    sum +
                    o.lines.reduce((a, l) => a + (l.served ? 0 : left(l)), 0),
                0,
            ),
        };
    });
    const [tfilter, setTfilter] = useState<TableFilter>('all');
    const tfilters = (['all', 'empty', 'occupied'] as TableFilter[]).map(
        (id) => ({
            id,
            n: board.filter((b) => id === 'all' || b.state === id).length,
        }),
    );
    const shownTables = board.filter(
        (b) => tfilter === 'all' || b.state === tfilter,
    );

    /* ---------- the open table ---------- */
    const cur = props.current;
    const [pickedCat, setCat] = useState<number | null>(null);
    const [q, setQ] = useState('');
    const [panel, setPanel] = useState<'cart' | 'ordered'>(() => {
        const b = board.find((x) => x.id === cur);

        return b?.state === 'occupied' && !b.draft ? 'ordered' : 'cart';
    });
    const [sheet, setSheet] = useState(false);

    const visit = (table: string | null) =>
        router.get(
            tablesIndex.url(table ? { query: { table } } : undefined),
            {},
            { preserveState: true, preserveScroll: true },
        );

    const openTable = (id: string) => {
        setCat(null);
        setQ('');
        setSheet(false);
        const b = board.find((x) => x.id === id);
        setPanel(b?.state === 'occupied' && !b.draft ? 'ordered' : 'cart');
        visit(id);
    };
    const backToBoard = () => {
        setSheet(false);
        visit(null);
    };

    /* ---------- menu ---------- */
    const searchIndex = useMemo(
        () =>
            core.items.map(
                (i) => [i, norm(`${i.name} ${i.name_ja ?? ''}`)] as const,
            ),
        [core.items],
    );
    const hits = useMemo(() => {
        const n = norm(q);

        return n
            ? searchIndex.filter(([, s]) => s.includes(n)).map(([i]) => i)
            : core.items;
    }, [q, searchIndex, core.items]);
    // Typing a word the open category does not have widens the search to every category.
    const cat =
        pickedCat &&
        hits.length &&
        !hits.some((i) => i.category_id === pickedCat)
            ? null
            : pickedCat;
    const cats = core.categories.map((c) => ({
        ...c,
        art: core.categoryArt(c),
        n: hits.filter((i) => i.category_id === c.id).length,
    }));
    const groups = cats
        .filter((c) => c.n && (!cat || c.id === cat))
        .map((c) => ({
            ...c,
            items: hits.filter((i) => i.category_id === c.id),
        }));
    const shownCount = groups.reduce((sum, g) => sum + g.items.length, 0);
    const landing = !cat && !q.trim();

    /* ---------- new order ---------- */
    const nameOf = (itemId: number) => {
        const item = itemById.get(itemId);

        return item ? core.nm(item) : '';
    };
    const table = cur ?? TAKEOUT;
    const cart = draftOf(table);
    const cartQty = draftQty(table);
    const cartSum = cart.reduce(
        (sum, l) => sum + l.qty * (itemById.get(l.itemId)?.price ?? 0),
        0,
    );
    const inCart = (id: number) =>
        cart.filter((l) => l.itemId === id).reduce((sum, l) => sum + l.qty, 0);

    const add = (id: number) => {
        put(table, id);
        setPanel('cart');
    };

    const removeLine = (line: DraftLine) => {
        const index = draftOf(table).findIndex((l) => l.uid === line.uid);
        setTableDraft(table, (lines) =>
            lines.filter((l) => l.uid !== line.uid),
        );
        say(t('removed', { x: nameOf(line.itemId) }), () =>
            setTableDraft(table, (lines) => [
                ...lines.slice(0, index),
                line,
                ...lines.slice(index),
            ]),
        );
    };

    const step = (line: DraftLine, d: number) => {
        if (line.qty + d < 1) {
            removeLine(line);

            return;
        }

        setTableDraft(table, (lines) =>
            lines.map((l) =>
                l.uid === line.uid ? { ...l, qty: l.qty + d } : l,
            ),
        );
    };

    const take = (id: number) => {
        const lines = cart.filter((l) => l.itemId === id);
        const plain = lines.find((l) => !l.notes.length && !l.memo);
        const line = plain ?? lines[lines.length - 1];

        if (line) {
            step(line, -1);
        }
    };

    const clearCart = () => {
        const old = draftOf(table);
        setTableDraft(table, () => []);
        say(t('cleared'), () => setTableDraft(table, () => old));
    };

    /* ---------- kitchen notes ---------- */
    const [noteBox, setNoteBox] = useState<NoteBox | null>(null);
    const openNote = (line: DraftLine) => {
        const item = itemById.get(line.itemId);

        if (item) {
            setNoteBox({
                uid: line.uid,
                item,
                notes: [...line.notes],
                memo: line.memo,
            });
        }
    };
    const noteChoices = noteBox
        ? NOTES.filter((n) => {
              const kind = isDrinkLike(
                  core.categoryById.get(noteBox.item.category_id ?? 0)?.name,
              );

              if (n.cats) {
                  return kind !== null && n.cats.includes(kind);
              }

              return kind ? TIMING.includes(n.id) : true;
          })
        : [];
    const toggleNote = (id: NoteId) =>
        setNoteBox((box) => {
            if (!box) {
                return box;
            }

            if (box.notes.includes(id)) {
                return { ...box, notes: box.notes.filter((x) => x !== id) };
            }

            const exclusive = (a: NoteId, b: NoteId) =>
                (HEAT.includes(a) && HEAT.includes(b)) ||
                (TIMING.includes(a) && TIMING.includes(b));

            return {
                ...box,
                notes: NOTES.map((n) => n.id).filter(
                    (x) =>
                        x === id ||
                        (box.notes.includes(x) && !exclusive(id, x)),
                ),
            };
        });
    const saveNote = () => {
        if (!noteBox) {
            return;
        }

        setTableDraft(table, (lines) =>
            lines.map((l) =>
                l.uid === noteBox.uid
                    ? { ...l, notes: noteBox.notes, memo: noteBox.memo.trim() }
                    : l,
            ),
        );
        setNoteBox(null);
    };

    /* ---------- the table's sent rounds ---------- */
    const tableRounds = liveRoundsOf(table)
        .map((o, i) => ({ o, n: i + 1 }))
        .reverse();
    const tableSum = liveRoundsOf(table).reduce(
        (sum, o) => sum + orderSum(o),
        0,
    );

    const setServed = (line: RoundLine) =>
        core.setMarks((m) => ({
            ...m,
            [line.id]: { ...m[line.id], served: !line.served },
        }));

    const reorder = (lines: RoundLine[], one = false) => {
        let n = 0;

        for (const l of lines) {
            if (l.itemId === null || !itemById.has(l.itemId)) {
                continue;
            }

            const qty = one ? 1 : left(l) || l.qty;
            n += qty;
            put(table, l.itemId, qty);
        }

        setPanel('cart');
        setSheet(window.innerWidth < 700);
        say(t('reordered', { n }));
    };

    /* ---------- dialogs ---------- */
    const dialogs = useRoundDialogs(core, {
        otherModal: Boolean(noteBox),
        onEscape: () => (noteBox ? setNoteBox(null) : setSheet(false)),
    });

    const confirmCart = () => {
        const extra = board.find((b) => b.id === table)?.state === 'occupied';
        dialogs.start(
            'order',
            {
                kind: extra ? 'extra' : 'order',
                table,
                no: null,
                at: Date.now(),
                staff: core.staffName,
                lines: cart.map((l) => ({
                    name: nameOf(l.itemId),
                    price: itemById.get(l.itemId)?.price ?? 0,
                    qty: l.qty,
                    notes: l.notes,
                    memo: l.memo,
                })),
            },
            {
                submit: cart.map((l) => ({
                    product_id: l.itemId,
                    quantity: l.qty,
                })),
            },
        );
    };

    const endFlow = (toBoard = false) => {
        if (dialogs.flow?.type === 'order') {
            setPanel('ordered');
        }

        dialogs.setFlow(null);
        setSheet(false);

        if (toBoard) {
            visit(null);
        }
    };

    return {
        ...core,
        ...dialogs,
        view: cur ? ('order' as const) : ('tables' as const),
        tables,
        tfilter,
        setTfilter,
        tfilters,
        shownTables,
        openTable,
        backToBoard,
        cur: table,
        cat,
        setCat,
        q,
        setQ,
        panel,
        setPanel,
        sheet,
        setSheet,
        hits,
        cats,
        groups,
        shownCount,
        landing,
        cart,
        cartQty,
        cartSum,
        inCart,
        add,
        take,
        step,
        removeLine,
        clearCart,
        noteBox,
        setNoteBox,
        openNote,
        noteChoices,
        toggleNote,
        saveNote,
        tableRounds,
        tableSum,
        roundState,
        setServed,
        reorder,
        left,
        orderSum,
        orderQty,
        confirmCart,
        endFlow,
    };
}

export type TablesApp = ReturnType<typeof useTablesPage>;
