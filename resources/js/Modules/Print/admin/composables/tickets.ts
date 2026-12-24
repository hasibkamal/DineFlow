import {
    isUber,
    lineQty,
    linePrice,
    nameOf,
    orderNo,
    payOf,
    staffName,
    TAKEOUT,
    total,
} from '@/Modules/Order/admin/composables/orders/desk';
import type { Pay } from '@/Modules/Order/admin/composables/orders/desk';
import type {
    Order,
    OrderItem,
} from '@/Modules/Order/admin/types/orders/order';

/*
 * The tickets the restaurant prints, as the screens preview them: the restaurant settings they
 * use, and the kitchen ticket, cancel ticket, guest bill and receipt built from an order.
 */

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
