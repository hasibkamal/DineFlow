import { router } from '@inertiajs/react';
import { useState } from 'react';

import transactions from '@/routes/admin/transactions';

import { yen } from '../../composables/orders/desk';
import { DeskDialog } from './DeskDialogs';

const FIELDS = [
    ['card', 'Card'],
    ['paypay', 'PayPay'],
    ['cash', 'Cash'],
] as const;

type Field = (typeof FIELDS)[number][0];

/** Today as Y-m-d in local time. */
const today = (): string => {
    const now = new Date();
    const p2 = (n: number) => String(n).padStart(2, '0');

    return `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`;
};

/** Add Uber sales: one day's Uber total, entered per payment method. */
export function UberSalesDialog({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    return open ? <UberSalesForm onClose={onClose} /> : null;
}

function UberSalesForm({ onClose }: { onClose: () => void }) {
    const [date, setDate] = useState(today);
    const [amounts, setAmounts] = useState<Record<Field, string>>({
        card: '',
        paypay: '',
        cash: '',
    });
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const num = (value: string) => Math.max(0, Math.round(Number(value) || 0));
    const sum = FIELDS.reduce((total, [key]) => total + num(amounts[key]), 0);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!sum || !date) {
            setError('Enter a date and at least one amount');

            return;
        }

        setBusy(true);
        router.post(
            transactions.uber.store.url(),
            {
                date,
                card: num(amounts.card),
                paypay: num(amounts.paypay),
                cash: num(amounts.cash),
            },
            {
                preserveScroll: true,
                onSuccess: onClose,
                onError: (errors) =>
                    setError(
                        Object.values(errors)[0] ??
                            'The Uber sales were not added.',
                    ),
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <DeskDialog
            open
            onClose={onClose}
            title="Add Uber sales"
            sub="Enter the total for one day"
        >
            <form className="grid gap-3.5" onSubmit={submit} noValidate>
                <label>
                    Date
                    <input
                        className="mt-1.5"
                        type="date"
                        max={today()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </label>
                {FIELDS.map(([key, label]) => (
                    <label key={key}>
                        {label}
                        <input
                            className="mt-1.5"
                            type="number"
                            inputMode="numeric"
                            min="0"
                            placeholder="0"
                            value={amounts[key]}
                            onChange={(e) =>
                                setAmounts({
                                    ...amounts,
                                    [key]: e.target.value,
                                })
                            }
                        />
                    </label>
                ))}
                <div className="sum">
                    <span>Total</span>
                    <b>{yen(sum)}</b>
                </div>
                {error ? (
                    <p className="err" role="alert">
                        {error}
                    </p>
                ) : null}
                <button type="submit" className="btn go wide" disabled={busy}>
                    Add Uber sales
                </button>
            </form>
        </DeskDialog>
    );
}
