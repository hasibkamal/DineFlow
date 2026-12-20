import { router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { TAKEOUT } from '@/Modules/CMS/frontend/composables/format';
import type { RoundState } from '@/Modules/CMS/frontend/composables/orders/rounds';
import {
    left,
    orderQty,
    orderSum,
    roundState,
    toRounds,
} from '@/Modules/CMS/frontend/composables/orders/rounds';
import { useRoundDialogs } from '@/Modules/CMS/frontend/composables/orders/useRoundDialogs';
import { useStaffCore } from '@/Modules/CMS/frontend/composables/useStaffCore';
import type {
    OrdersPageProps,
    Round,
} from '@/Modules/CMS/frontend/types/orders/order';
import type { StaffTable } from '@/Modules/CMS/frontend/types/tables/table';
import { index as tablesIndex } from '@/routes/cms/tables';

/** The order history: today's rounds and those of running orders, newest first. */
export function useOrdersPage(props: OrdersPageProps) {
    const core = useStaffCore(props);
    const { itemById } = core;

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

    const [hTable, setHTable] = useState<string>('all');
    const [hState, setHState] = useState<'all' | RoundState>('all');
    const [histOpen, setHistOpen] = useState<number | null>(null);
    const hist = [...rounds]
        .reverse()
        .filter(
            (o) =>
                (hTable === 'all' || o.table === hTable) &&
                (hState === 'all' || roundState(o) === hState),
        );
    const histPick = hist.find((o) => o.id === histOpen) ?? null;
    const summary = (o: Round) =>
        o.lines.map((l) => `${l.name} ×${left(l) || l.qty}`).join(core.sep);

    /** Put the round's items in the table's cart and open that table. */
    const reorder = (o: Round) => {
        for (const l of o.lines) {
            if (l.itemId !== null && itemById.has(l.itemId)) {
                core.put(o.table, l.itemId, left(l) || l.qty);
            }
        }

        router.visit(tablesIndex.url({ query: { table: o.table } }));
    };

    const dialogs = useRoundDialogs(core, {
        onEscape: () => setHistOpen(null),
    });

    const endFlow = () => dialogs.setFlow(null);

    return {
        ...core,
        ...dialogs,
        tables,
        hTable,
        setHTable,
        hState,
        setHState,
        hist,
        histPick,
        setHistOpen,
        summary,
        reorder,
        left,
        orderSum,
        orderQty,
        roundState,
        endFlow,
    };
}

export type OrdersApp = ReturnType<typeof useOrdersPage>;
