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
    order_date: string | null;
    print_request: boolean;
    items_count?: number;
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
    search?: string;
    order_status?: OrderStatus;
    payment_status?: PaymentStatus;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    per_page?: number;
}

export interface OrderOptions {
    orderStatuses: Option[];
    paymentStatuses: Option[];
    paymentMethods: Option[];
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
