export interface StaffProps {
    staff: { name: string };
}

/** Which screen the shell shows: its nav entry, or the full-screen order view. */
export type StaffView = 'tables' | 'order' | 'history' | 'settings';

export interface MenuCategory {
    id: number;
    name: string;
    name_ja: string | null;
    /** Dish illustration spec shown on the category tile. */
    art: string | null;
}

export interface MenuItem {
    id: number;
    name: string;
    name_ja: string | null;
    category_id: number | null;
    price: number | null;
    image: string | null;
    /** Dish illustration spec, shown when there is no image. */
    art: string | null;
}
