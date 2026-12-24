import type { Order, OrderItem, OrderRound } from '../../types/orders/order';

/** The staff screen's fixed take-out table. */
export const TAKEOUT = 'Take Out';

export const METHODS = [
    ['cash', 'Cash'],
    ['card', 'Card'],
    ['paypay', 'PayPay'],
] as const;

export type Method = (typeof METHODS)[number][0];

export type Pay = Record<Method, number>;

const MON = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

const p2 = (n: number) => String(n).padStart(2, '0');

const toDate = (value: string | null | undefined): Date | null => {
    const date = value ? new Date(value) : null;

    return date && !isNaN(date.getTime()) ? date : null;
};

/** ¥7,300, or -¥200 for a negative amount. */
export const yen = (n: number | string | null | undefined): string => {
    const value = Math.round(Number(n ?? 0));

    return (value < 0 ? '-¥' : '¥') + Math.abs(value).toLocaleString('en-US');
};

/** 21 Dec */
export const fDay = (value: string | null | undefined): string => {
    const d = toDate(value);

    return d ? `${d.getDate()} ${MON[d.getMonth()]}` : '—';
};

/** 21 Dec 2026 */
export const fDate = (value: string | null | undefined): string => {
    const d = toDate(value);

    return d ? `${fDay(value)} ${d.getFullYear()}` : '—';
};

/** 19:53 */
export const clock = (value: string | null | undefined): string => {
    const d = toDate(value);

    return d ? `${p2(d.getHours())}:${p2(d.getMinutes())}` : '';
};

/** Minutes since the given time. */
export const age = (value: string | null | undefined, now = Date.now()) => {
    const d = toDate(value);

    return d ? Math.max(0, Math.floor((now - d.getTime()) / 60000)) : 0;
};

/** 47 min, or 1 h 5 min. */
export const ago = (value: string | null | undefined, now = Date.now()) => {
    const m = age(value, now);

    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};

/** Table 2, or Takeout. */
export const tableName = (table: string | null | undefined): string =>
    !table || table === TAKEOUT ? 'Takeout' : `Table ${table}`;

/** A day's Uber sales, entered on the transactions page: no table and no items. */
export const isUber = (order: Order): boolean => order.order_type === 'uber';

/** Table 2, Takeout or Uber. */
export const nameOf = (order: Order): string =>
    isUber(order) ? 'Uber' : tableName(order.table_number);

/** The short label in the table chip: 2, 4A, TO or UB. */
export const chipOf = (order: Order): string => {
    if (isUber(order)) {
        return 'UB';
    }

    return !order.table_number || order.table_number === TAKEOUT
        ? 'TO'
        : order.table_number;
};

export const orderNo = (order: Order): string =>
    order.tracking_number ?? `#${order.id}`;

export const staffName = (order: Order): string =>
    order.user?.name ??
    order.rounds?.find((round) => round.staff)?.staff ??
    '—';

export const isOpen = (order: Order): boolean =>
    ['pending', 'prepare', 'cancel-request'].includes(order.order_status);

/** The design's three states: pending (any open order), completed and cancelled. */
export const deskStatus = (
    order: Order,
): 'pending' | 'completed' | 'cancelled' =>
    order.order_status === 'completed'
        ? 'completed'
        : order.order_status === 'canceled'
          ? 'cancelled'
          : 'pending';

export const STATUS_LABEL = {
    pending: 'Pending',
    completed: 'Completed',
    cancelled: 'Cancelled',
} as const;

export const lineQty = (item: OrderItem): number => Number(item.quantity ?? 0);

export const linePrice = (item: OrderItem): number => Number(item.price ?? 0);

/** The order total: the stored total, or the items' sum when it is missing. */
export const total = (order: Order): number =>
    order.total_amount !== null && order.total_amount !== ''
        ? Math.round(Number(order.total_amount))
        : (order.items ?? []).reduce(
              (sum, item) => sum + lineQty(item) * linePrice(item),
              0,
          );

/** How many items the order has, counting quantities. */
export const count = (order: Order): number =>
    order.items_quantity ??
    (order.items ?? []).reduce((sum, item) => sum + lineQty(item), 0);

export const payOf = (order: Order): Pay | null =>
    order.payment_status === 'paid'
        ? {
              cash: Math.round(Number(order.cash_amount ?? 0)),
              card: Math.round(Number(order.card_amount ?? 0)),
              paypay: Math.round(Number(order.paypay_amount ?? 0)),
          }
        : null;

/** Card, or Cash + PayPay. */
export const how = (order: Order): string => {
    const pay = payOf(order);

    return pay
        ? METHODS.filter(([key]) => pay[key])
              .map(([, label]) => label)
              .join(' + ')
        : '';
};

export interface RoundGroup {
    round: OrderRound | null;
    items: OrderItem[];
}

/** The order's items under their round, in order; items without a known round go last. */
export const roundsOf = (order: Order): RoundGroup[] => {
    const rounds = order.rounds ?? [];
    const items = order.items ?? [];
    const ids = new Set(rounds.map((round) => round.id));
    const groups: RoundGroup[] = rounds.map((round) => ({
        round,
        items: items.filter((item) => item.round_id === round.id),
    }));
    const rest = items.filter(
        (item) => item.round_id === null || !ids.has(item.round_id),
    );

    if (rest.length > 0) {
        groups.push({ round: null, items: rest });
    }

    return groups.filter((group) => group.items.length > 0);
};

/** Notes to pay with: the exact total, then the next ¥1,000, ¥5,000 and ¥10,000. */
export const bills = (n: number): number[] =>
    [n, ...[1000, 5000, 10000].map((b) => Math.ceil(n / b) * b)]
        .filter((x, i, a) => a.indexOf(x) === i)
        .slice(0, 4);
