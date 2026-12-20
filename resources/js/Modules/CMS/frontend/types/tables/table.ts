import type { MenuCategory, MenuItem, StaffProps } from '../common';
import type { ServerRound } from '../orders/order';

/** Props of the tables page: the board, and the order screen of the table in ?table=. */
export interface TablesPageProps extends StaffProps {
    current: string | null;
    tables: { id: string }[];
    categories: MenuCategory[];
    items: MenuItem[];
    /** Rounds of running orders. */
    rounds: ServerRound[];
}

export interface StaffTable {
    id: string;
    takeout: boolean;
}

export type NoteId =
    | 'mild'
    | 'medium'
    | 'hot'
    | 'vhot'
    | 'noonion'
    | 'nocori'
    | 'noice'
    | 'first'
    | 'later';

/** An item waiting in a table's cart, not yet sent to the kitchen. */
export interface DraftLine {
    uid: number;
    itemId: number;
    qty: number;
    notes: NoteId[];
    memo: string;
}
