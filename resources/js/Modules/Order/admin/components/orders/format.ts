import type { ColorType } from '@/Core/Admin/utils/colors';

import type {
    Option,
    OrderStatus,
    PaymentStatus,
} from '../../types/orders/order';

export const ORDER_STATUS_COLOR: Record<OrderStatus, ColorType> = {
    pending: 'warning',
    prepare: 'info',
    completed: 'success',
    'cancel-request': 'secondary',
    canceled: 'error',
};

export const PAYMENT_STATUS_COLOR: Record<PaymentStatus, ColorType> = {
    unpaid: 'error',
    paid: 'success',
};

/** The option label for a value, falling back to the raw value. */
export function optionLabel(options: Option[], value: string | null): string {
    if (!value) {
        return '-';
    }

    return options.find((option) => option.value === value)?.label ?? value;
}

export function formatAmount(value: string | number | null): string {
    if (value === null || value === '') {
        return '-';
    }

    return Number(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export function formatDateTime(value: string | null): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);

    return isNaN(date.getTime())
        ? '-'
        : date.toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
          });
}
