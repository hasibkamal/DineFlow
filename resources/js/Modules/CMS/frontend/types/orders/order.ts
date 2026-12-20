import type { MenuCategory, MenuItem, StaffProps } from '../common';
import type { NoteId } from '../tables/table';

/** Props of the orders page (Order module): the order history. */
export interface OrdersPageProps extends StaffProps {
    tables: { id: string }[];
    categories: MenuCategory[];
    items: MenuItem[];
    /** Rounds of running orders and the rest of today's. */
    rounds: ServerRound[];
}

export interface ServerRound {
    id: number;
    order_id: number;
    order_no: string | null;
    /** Whether the round's order is still running, so its table counts as occupied. */
    open: boolean;
    table: string | null;
    at: string | null;
    staff: string | null;
    is_printed: boolean;
    lines: ServerLine[];
}

export interface ServerLine {
    id: number;
    product_id: number | null;
    name: string | null;
    name_ja: string | null;
    price: number;
    qty: number;
}

/** A sent item, with what this device knows about it beyond the server data. */
export interface RoundLine {
    id: number;
    itemId: number | null;
    name: string;
    price: number;
    qty: number;
    cancelled: number;
    served: boolean;
}

/** A round sent to the kitchen: the reference app calls this an order. */
export interface Round {
    id: number;
    orderNo: string | null;
    open: boolean;
    table: string;
    at: number;
    staff: string;
    lines: RoundLine[];
}

/** Served and cancelled state kept on this device, keyed by order item id. */
export type LineMarks = Record<
    number,
    { served?: boolean; cancelled?: number }
>;

export type TicketKind = 'order' | 'extra' | 'cancel' | 'reprint';

export interface TicketLine {
    name: string;
    price: number;
    qty: number;
    notes: NoteId[];
    memo: string;
}

export interface TicketJob {
    kind: TicketKind;
    no: string | null;
    table: string;
    at: number;
    staff: string;
    reason?: CancelReason;
    lines: TicketLine[];
}

export type CancelReason = 'rMistake' | 'rCustomer' | 'rSold' | 'rDelay';

export interface TicketOptions {
    paper: 58 | 80;
    prices: boolean;
}
