export type OrderStatus =
    | 'pending'
    | 'prepare'
    | 'completed'
    | 'cancel-request'
    | 'canceled';

export type PaymentStatus = 'unpaid' | 'paid';

export interface Option {
    value: string;
    label: string;
}

export interface OrderUser {
    id: number;
    name: string;
    email: string;
}

export interface OrderRound {
    id: number;
    table_number: string | null;
    is_printed: boolean;
    /** Name of the staff member who sent the round, when loaded. */
    staff?: string | null;
    created_at: string | null;
}

export interface OrderItem {
    id: number;
    round_id: number | null;
    product_id: number | null;
    product_name: string | null;
    product_image: string | null;
    price: string | null;
    quantity: string | null;
    subtotal: number;
}

export interface Order {
    id: number;
    tracking_number: string | null;
    user_id: number | null;
    user?: OrderUser | null;
    order_type: string | null;
    table_number: string | null;
    total_amount: string | null;
    paid_amount: string | null;
    payment_method: string | null;
    card_amount: string | null;
    cash_amount: string | null;
    paypay_amount: string | null;
    payment_status: PaymentStatus;
    order_status: OrderStatus;
    /** Why the whole order was cancelled, from the cancel dialog. */
    cancel_reason: string | null;
    order_date: string | null;
    /** When the payment was first taken. */
    paid_at: string | null;
    print_request: boolean;
    items_count?: number;
    /** Total quantity over all items, on list rows. */
    items_quantity?: number;
    rounds?: OrderRound[];
    items?: OrderItem[];
    is_archive: boolean;
    created_by: number | null;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
}

export interface OrderPaginated {
    data: Order[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: Array<{ url: string | null; label: string; active: boolean }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export type OrderStats = Record<OrderStatus, number>;

export interface OrderFilters {
    search?: string | null;
    order_status?: OrderStatus | null;
    payment_status?: PaymentStatus | null;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    per_page?: number;
    /** Period id: today, yesterday, 7, 15, month, 90, 180, year or custom. */
    period?: string | null;
    from?: string | null;
    to?: string | null;
    staff?: number | null;
}

export interface OrderOptions {
    orderStatuses: Option[];
    paymentStatuses: Option[];
    paymentMethods: Option[];
    cancelReasons: Option[];
}

export interface StaffOption {
    id: number;
    name: string;
}

export interface OrderFormData {
    order_status: OrderStatus;
    payment_status: PaymentStatus;
    table_number: string;
    payment_method: string;
    paid_amount: string;
    card_amount: string;
    cash_amount: string;
    paypay_amount: string;
}

/** Restaurant (dine-in and take-out) or Uber; no channel lists both. */
export type TransactionChannel = 'restaurant' | 'uber';

export interface TransactionFilters {
    search?: string | null;
    period?: string | null;
    from?: string | null;
    to?: string | null;
    channel?: TransactionChannel | null;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
}

/** Sales over the transactions filter: the total and the amount per payment method. */
export interface TransactionTotals {
    total: number;
    cash: number;
    card: number;
    paypay: number;
}
