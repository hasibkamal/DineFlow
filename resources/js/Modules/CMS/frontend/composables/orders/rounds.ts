import type { MenuItem } from '../../types/common';
import type {
    LineMarks,
    Round,
    RoundLine,
    ServerRound,
} from '../../types/orders/order';
import type { Lang } from '../i18n';

export type RoundState = 'stOpen' | 'served' | 'cancelled';

/** Server rounds, oldest first, with the served and cancelled marks of this device applied. */
export function toRounds(
    serverRounds: ServerRound[],
    marks: LineMarks,
    itemById: Map<number, MenuItem>,
    lang: Lang = 'en',
): Round[] {
    return serverRounds
        .map((r) => ({
            id: r.id,
            orderNo: r.order_no,
            open: r.open,
            table: r.table ?? '',
            at: r.at ? Date.parse(r.at) : 0,
            staff: r.staff ?? '',
            lines: r.lines.map((l) => ({
                id: l.id,
                itemId: l.product_id,
                name:
                    (lang === 'ja' ? l.name_ja : null) ??
                    l.name ??
                    itemById.get(l.product_id ?? 0)?.name ??
                    '—',
                price: l.price,
                qty: l.qty,
                cancelled: Math.min(l.qty, marks[l.id]?.cancelled ?? 0),
                served: Boolean(marks[l.id]?.served),
            })),
        }))
        .sort((a, b) => a.id - b.id);
}

/** How many of the line are still on the order. */
export const left = (l: RoundLine): number => l.qty - l.cancelled;

export const orderSum = (o: Round): number =>
    o.lines.reduce((sum, l) => sum + left(l) * l.price, 0);

export const orderQty = (o: Round): number =>
    o.lines.reduce((sum, l) => sum + left(l), 0);

export const roundState = (o: Round): RoundState =>
    !orderQty(o)
        ? 'cancelled'
        : o.lines.some((l) => left(l) && !l.served)
          ? 'stOpen'
          : 'served';
