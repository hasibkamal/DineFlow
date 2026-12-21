import type { Order, OrderItem, OrderRound } from '../../types/orders/order';

/** The staff screen's fixed take-out table. */
export const TAKEOUT = 'Take Out';

/** The restaurant settings the tickets use (Settings, stored in `configurations`). */
export interface ReceiptSettings {
    restaurant_name: string;
    /** Invoice registration number: T and 13 digits. */
    registration_number: string;
    /** The closing line and the second closing line. */
    receipt_footer: string;
    receipt_credit: string;
    /** Tax included in prices, in percent: eating in (and alcohol), and takeout. */
    tax_dine_in: number;
    tax_takeout: number;
    /** Receipt paper width in mm. */
    paper_width: 58 | 80;
    auto_print_kitchen: boolean;
    auto_print_receipt: boolean;
    kitchen_prices: boolean;
}

export const RECEIPT_DEFAULTS: ReceiptSettings = {
    restaurant_name: 'DineFlow',
    registration_number: '',
    receipt_footer: 'Thank You',
    receipt_credit: '',
    tax_dine_in: 10,
    tax_takeout: 8,
    paper_width: 80,
    auto_print_kitchen: true,
    auto_print_receipt: false,
    kitchen_prices: false,
};

type SettingsInput = Partial<Record<keyof ReceiptSettings, unknown>>;

/** Ticket settings from a stored configuration, with defaults for anything missing. */
export const receiptSettings = (
    config?: SettingsInput | null,
): ReceiptSettings => {
    const text = (key: keyof ReceiptSettings) =>
        typeof config?.[key] === 'string' ? (config[key] as string) : '';
    const number = (key: keyof ReceiptSettings, fallback: number) => {
        const value = Number(config?.[key]);

        return config?.[key] === null ||
            config?.[key] === undefined ||
            config?.[key] === '' ||
            isNaN(value)
            ? fallback
            : value;
    };
    const flag = (key: keyof ReceiptSettings, fallback: boolean) =>
        config?.[key] === null || config?.[key] === undefined
            ? fallback
            : Boolean(config[key]);

    return {
        restaurant_name:
            text('restaurant_name') || RECEIPT_DEFAULTS.restaurant_name,
        registration_number: text('registration_number'),
        receipt_footer: text('receipt_footer'),
        receipt_credit: text('receipt_credit'),
        tax_dine_in: number('tax_dine_in', RECEIPT_DEFAULTS.tax_dine_in),
        tax_takeout: number('tax_takeout', RECEIPT_DEFAULTS.tax_takeout),
        paper_width: number('paper_width', 80) === 58 ? 58 : 80,
        auto_print_kitchen: flag('auto_print_kitchen', true),
        auto_print_receipt: flag('auto_print_receipt', false),
        kitchen_prices: flag('kitchen_prices', false),
    };
};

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

/* ---------- tickets ---------- */

export interface SlipLine {
    name: string;
    qty: number;
    price: number;
    rate?: number;
}

export interface SlipTax {
    rate: number;
    amount: number;
    tax: number;
}

export type SlipKind = 'kitchen' | 'cancel' | 'bill' | 'receipt';

export interface Slip {
    kind: SlipKind;
    /** A kitchen ticket for a later round: printed as EXTRA ORDER. */
    extra?: boolean;
    order: Order;
    roundId?: number | null;
    no: string;
    table: string | null;
    tname: string;
    at: string;
    staff: string;
    lines: SlipLine[];
    total: number;
    pay: Pay | null;
    /** Cash handed over, for the change line on a receipt. */
    got: number;
    taxes: SlipTax[];
}

/** One line per product and price, quantities added up. */
const merge = (items: OrderItem[]): SlipLine[] => {
    const lines = new Map<string, SlipLine>();

    items.forEach((item) => {
        const key = `${item.product_id}|${linePrice(item)}`;
        const line = lines.get(key);

        if (line) {
            line.qty += lineQty(item);
        } else {
            lines.set(key, {
                name: item.product_name ?? 'Removed product',
                qty: lineQty(item),
                price: linePrice(item),
            });
        }
    });

    return [...lines.values()].filter((line) => line.qty > 0);
};

const base = (order: Order) => ({
    order,
    no: orderNo(order),
    table: order.table_number,
    tname: nameOf(order),
    staff: staffName(order),
});

/** A kitchen (or cancel) ticket for some of the order's items. */
export const kitchenSlip = (
    order: Order,
    items: OrderItem[],
    kind: 'kitchen' | 'cancel' = 'kitchen',
    options: { extra?: boolean; roundId?: number | null } = {},
): Slip => ({
    ...base(order),
    kind,
    extra: options.extra ?? false,
    roundId: options.roundId ?? null,
    at: new Date().toISOString(),
    lines: merge(items),
    total: 0,
    pay: null,
    got: 0,
    taxes: [],
});

/** The guest bill or the receipt, with the tax included in each rate. */
export const billSlip = (
    order: Order,
    kind: 'bill' | 'receipt',
    got = 0,
    pay: Pay | null = payOf(order),
    settings: Pick<
        ReceiptSettings,
        'tax_dine_in' | 'tax_takeout'
    > = RECEIPT_DEFAULTS,
): Slip => {
    const rate =
        isUber(order) ||
        order.table_number === TAKEOUT ||
        order.order_type === 'takeout'
            ? settings.tax_takeout
            : settings.tax_dine_in;
    const lines = merge(order.items ?? []).map((line) => ({ ...line, rate }));
    const amount =
        lines.length > 0
            ? lines.reduce((sum, l) => sum + l.qty * l.price, 0)
            : total(order);

    return {
        ...base(order),
        kind,
        at:
            kind === 'receipt'
                ? (order.paid_at ??
                  order.order_date ??
                  new Date().toISOString())
                : new Date().toISOString(),
        lines,
        total: total(order),
        pay,
        got,
        taxes:
            amount > 0
                ? [
                      {
                          rate,
                          amount,
                          tax: Math.floor((amount * rate) / (100 + rate)),
                      },
                  ]
                : [],
    };
};

/** Notes to pay with: the exact total, then the next ¥1,000, ¥5,000 and ¥10,000. */
export const bills = (n: number): number[] =>
    [n, ...[1000, 5000, 10000].map((b) => Math.ceil(n / b) * b)]
        .filter((x, i, a) => a.indexOf(x) === i)
        .slice(0, 4);
