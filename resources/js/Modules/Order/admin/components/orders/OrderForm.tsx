import { useForm } from '@inertiajs/react';
import type React from 'react';
import { toast } from 'sonner';

import {
    FormCard,
    FormDialog,
    FormField,
    FormInput,
    FormSelect,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { update } from '@/routes/admin/orders';

import type {
    Order,
    OrderFormData,
    OrderOptions,
    OrderStatus,
    PaymentStatus,
} from '../../types/orders/order';

type AmountField =
    | 'paid_amount'
    | 'cash_amount'
    | 'card_amount'
    | 'paypay_amount';

const AMOUNTS: [AmountField, string][] = [
    ['paid_amount', 'Paid (¥)'],
    ['cash_amount', 'Cash (¥)'],
    ['card_amount', 'Card (¥)'],
    ['paypay_amount', 'PayPay (¥)'],
];

/** The order's status, payment and table, in the admin design's form style. */
export function OrderFields({
    order,
    orderStatuses,
    paymentStatuses,
    paymentMethods,
    bare = false,
    onSaved,
}: OrderOptions & {
    order: Order;
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const { data, setData, submit, processing, errors, clearErrors } =
        useForm<OrderFormData>({
            order_status: order.order_status,
            payment_status: order.payment_status,
            table_number: order.table_number ?? '',
            payment_method: order.payment_method ?? '',
            paid_amount: order.paid_amount ?? '',
            card_amount: order.card_amount ?? '',
            cash_amount: order.cash_amount ?? '',
            paypay_amount: order.paypay_amount ?? '',
        });

    const setField = <K extends keyof OrderFormData>(
        field: K,
        value: OrderFormData[K],
    ) => {
        setData(field, value as never);
        clearErrors(field);
    };

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        submit(update(order.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Order saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    return (
        <FormCard
            id="order-form"
            onSubmit={save}
            bare={bare}
            className="space-y-4"
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                    id="order_status"
                    label="Order status"
                    error={errors.order_status}
                >
                    <FormSelect
                        id="order_status"
                        value={data.order_status}
                        invalid={Boolean(errors.order_status)}
                        onChange={(e) =>
                            setField(
                                'order_status',
                                e.target.value as OrderStatus,
                            )
                        }
                    >
                        {orderStatuses.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </FormSelect>
                </FormField>

                <FormField
                    id="payment_status"
                    label="Payment"
                    error={errors.payment_status}
                >
                    <FormSelect
                        id="payment_status"
                        value={data.payment_status}
                        invalid={Boolean(errors.payment_status)}
                        onChange={(e) =>
                            setField(
                                'payment_status',
                                e.target.value as PaymentStatus,
                            )
                        }
                    >
                        {paymentStatuses.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </FormSelect>
                </FormField>

                <FormField
                    id="table_number"
                    label="Table"
                    error={errors.table_number}
                >
                    <FormInput
                        id="table_number"
                        value={data.table_number}
                        maxLength={50}
                        invalid={Boolean(errors.table_number)}
                        onChange={(e) =>
                            setField('table_number', e.target.value)
                        }
                    />
                </FormField>

                <FormField
                    id="payment_method"
                    label="Paid with"
                    error={errors.payment_method}
                >
                    <FormSelect
                        id="payment_method"
                        value={data.payment_method}
                        invalid={Boolean(errors.payment_method)}
                        onChange={(e) =>
                            setField('payment_method', e.target.value)
                        }
                    >
                        <option value="">Not set</option>
                        {paymentMethods.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </FormSelect>
                </FormField>

                {AMOUNTS.map(([field, label]) => (
                    <FormField
                        key={field}
                        id={field}
                        label={label}
                        error={errors[field]}
                    >
                        <FormInput
                            id={field}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            step="0.01"
                            value={data[field]}
                            invalid={Boolean(errors[field])}
                            onChange={(e) => setField(field, e.target.value)}
                            className="tabular-nums"
                        />
                    </FormField>
                ))}
            </div>

            <SubmitButton processing={processing} className="mt-1">
                Save order
            </SubmitButton>
        </FormCard>
    );
}

/** The order dialog for the order picked on the list; closed while it is null. */
export function OrderForm({
    order,
    onClose,
    ...options
}: OrderOptions & {
    order: Order | null;
    onClose: () => void;
}) {
    return (
        <FormDialog
            open={order !== null}
            onClose={onClose}
            title="Edit order"
            description={order?.tracking_number ?? undefined}
        >
            {order && (
                <OrderFields
                    key={order.id}
                    order={order}
                    bare
                    onSaved={onClose}
                    {...options}
                />
            )}
        </FormDialog>
    );
}
