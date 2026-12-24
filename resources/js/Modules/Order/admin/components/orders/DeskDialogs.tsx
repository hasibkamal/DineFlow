import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { router } from '@inertiajs/react';
import clsx from 'clsx';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import orders from '@/routes/admin/orders';
import {
    bills,
    METHODS,
    orderNo,
    payOf,
    nameOf,
    total,
    yen,
} from '../../composables/orders/desk';
import type { Method, Pay } from '../../composables/orders/desk';
import type { Option, Order } from '../../types/orders/order';

/* ---------- the shell every desk dialog uses ---------- */

export function DeskDialog({
    open,
    onClose,
    title,
    sub,
    className = '',
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    sub?: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    return (
        <Dialog open={open} onClose={onClose} className="relative z-80">
            <div
                aria-hidden="true"
                className="fixed inset-0 bg-[rgba(20,28,38,0.62)]"
            />
            <div className="fixed inset-0 grid place-items-end overflow-y-auto sm:place-items-center sm:p-4">
                <DialogPanel className={clsx('od dialog', className)}>
                    <header>
                        <div>
                            <DialogTitle as="h2">{title}</DialogTitle>
                            {sub ? <p>{sub}</p> : null}
                        </div>
                        <button
                            type="button"
                            className="iconbtn -mt-2 -mr-2"
                            aria-label="Close"
                            onClick={onClose}
                        >
                            <NavIcon name="close" className="ic" />
                        </button>
                    </header>
                    {children}
                </DialogPanel>
            </div>
        </Dialog>
    );
}

/* ---------- payment ---------- */

type PayMode = Method | 'split';

export interface PayJob {
    order: Order;
    /** Changing the payment of a completed order. */
    edit?: boolean;
}

/** Take (or change) the payment: cash with change, card, PayPay or split. */
export function PayDialog({
    job,
    onClose,
    onPaid,
}: {
    job: PayJob | null;
    onClose: () => void;
    onPaid: (order: Order, pay: Pay, got: number) => void;
}) {
    return job ? <PayForm job={job} onClose={onClose} onPaid={onPaid} /> : null;
}

function PayForm({
    job,
    onClose,
    onPaid,
}: {
    job: PayJob;
    onClose: () => void;
    onPaid: (order: Order, pay: Pay, got: number) => void;
}) {
    const old = payOf(job.order);
    const used = old ? METHODS.filter(([key]) => old[key]) : [];
    const [mode, setMode] = useState<PayMode>(
        used.length > 1 ? 'split' : (used[0]?.[0] ?? 'cash'),
    );
    const [got, setGot] = useState('');
    const [split, setSplit] = useState<Record<Method, string>>({
        cash: old?.cash ? String(old.cash) : '',
        card: old?.card ? String(old.card) : '',
        paypay: old?.paypay ? String(old.paypay) : '',
    });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const order = job.order;
    const due = total(order);
    const num = (v: string) =>
        Math.max(0, Math.round(Number(v.replace(/[^\d]/g, '')) || 0));
    const received = got === '' ? due : num(got);
    const splitSum = METHODS.reduce((sum, [key]) => sum + num(split[key]), 0);

    let pay: Pay = { cash: 0, card: 0, paypay: 0 };
    let ok = true;

    if (mode === 'split') {
        pay = {
            cash: num(split.cash),
            card: num(split.card),
            paypay: num(split.paypay),
        };
        ok = splitSum === due;
    } else if (mode === 'cash') {
        pay.cash = due;
        ok = received >= due;
    } else {
        pay[mode] = due;
    }

    const submit = () => {
        if (!ok || busy) {
            return;
        }

        setBusy(true);
        router.post(orders.payment.url(order.id), pay, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () =>
                onPaid(order, pay, mode === 'cash' ? received : pay.cash),
            onError: (errors) =>
                setError(
                    Object.values(errors)[0] ?? 'The payment was not saved.',
                ),
            onFinish: () => setBusy(false),
        });
    };

    const unpaid = () => {
        setBusy(true);
        router.delete(orders.payment.destroy.url(order.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: onClose,
            onFinish: () => setBusy(false),
        });
    };

    return (
        <DeskDialog
            open
            onClose={onClose}
            title={job.edit ? 'Change payment' : 'Take payment'}
            sub={`${nameOf(order)}, ${orderNo(order)}`}
        >
            <p className="huge c">{yen(due)}</p>
            <div className="pm">
                {[...METHODS, ['split', 'Split'] as const].map(
                    ([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            className={mode === key ? 'on' : ''}
                            onClick={() => {
                                setMode(key);
                                setError(null);
                            }}
                        >
                            {label}
                        </button>
                    ),
                )}
            </div>

            {mode === 'cash' ? (
                <>
                    <label>
                        Cash received
                        <input
                            className="bigin mt-1.5"
                            inputMode="numeric"
                            placeholder={String(due)}
                            value={got}
                            onChange={(e) => setGot(e.target.value)}
                        />
                    </label>
                    <div className="chips">
                        {bills(due).map((amount, index) => (
                            <button
                                key={amount}
                                type="button"
                                className={clsx(
                                    'chip',
                                    got !== '' && received === amount && 'on',
                                )}
                                onClick={() => setGot(String(amount))}
                            >
                                {index === 0 ? 'Exact' : yen(amount)}
                            </button>
                        ))}
                    </div>
                    <div className={clsx('chgr sum', !ok && 'bad')}>
                        <span>{ok ? 'Change' : 'Still missing'}</span>
                        <b className={ok ? 'chg' : ''}>
                            {yen(Math.abs(received - due))}
                        </b>
                    </div>
                </>
            ) : null}

            {mode === 'split' ? (
                <>
                    {METHODS.map(([key, label]) => (
                        <div className="spl" key={key}>
                            <b>{label}</b>
                            <input
                                inputMode="numeric"
                                placeholder="0"
                                value={split[key]}
                                onChange={(e) =>
                                    setSplit({
                                        ...split,
                                        [key]: e.target.value,
                                    })
                                }
                            />
                            <button
                                type="button"
                                className="btn line sm"
                                onClick={() =>
                                    setSplit({
                                        ...split,
                                        [key]: String(
                                            Math.max(
                                                0,
                                                due -
                                                    (splitSum -
                                                        num(split[key])),
                                            ),
                                        ),
                                    })
                                }
                            >
                                Rest
                            </button>
                        </div>
                    ))}
                    <div className={clsx('chgr sum', !ok && 'bad')}>
                        <span>
                            {ok
                                ? 'Adds up'
                                : splitSum > due
                                  ? 'Too much by'
                                  : 'Still missing'}
                        </span>
                        <b>{yen(Math.abs(due - splitSum))}</b>
                    </div>
                </>
            ) : null}

            {error ? <p className="err">{error}</p> : null}

            <button
                type="button"
                className="btn go wide"
                disabled={!ok || busy}
                onClick={submit}
            >
                {job.edit ? 'Save payment' : 'Complete payment'}
            </button>
            {job.edit ? (
                <button
                    type="button"
                    className="btn text wide"
                    disabled={busy}
                    onClick={unpaid}
                >
                    Mark as unpaid
                </button>
            ) : null}
        </DeskDialog>
    );
}

/* ---------- cancelling ---------- */

/** Cancel the whole order with a reason; then offer the kitchen a cancel ticket. */
export function CancelDialog({
    order,
    reasons,
    onClose,
    onCancelled,
}: {
    order: Order | null;
    reasons: Option[];
    onClose: () => void;
    onCancelled: (order: Order) => void;
}) {
    return order ? (
        <CancelForm
            order={order}
            reasons={reasons}
            onClose={onClose}
            onCancelled={onCancelled}
        />
    ) : null;
}

function CancelForm({
    order,
    reasons,
    onClose,
    onCancelled,
}: {
    order: Order;
    reasons: Option[];
    onClose: () => void;
    onCancelled: (order: Order) => void;
}) {
    const [reason, setReason] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = () => {
        setBusy(true);
        router.post(
            orders.cancel.url(order.id),
            { reason },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => onCancelled(order),
                onError: (errors) =>
                    setError(errors.reason ?? 'The order was not cancelled.'),
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <DeskDialog
            open
            onClose={onClose}
            title="Cancel the whole order?"
            sub={`${nameOf(order)} · ${yen(total(order))}`}
        >
            <h3>Reason</h3>
            <div className="chips">
                {reasons.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        className={clsx(
                            'chip',
                            reason === option.value && 'on',
                        )}
                        onClick={() => setReason(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
            <p className="hint">
                It moves to cancelled orders and is left out of sales. A cancel
                ticket is prepared for the kitchen.
            </p>
            {error ? <p className="err">{error}</p> : null}
            <div className="two">
                <button type="button" className="btn line" onClick={onClose}>
                    Keep the order
                </button>
                <button
                    type="button"
                    className="btn danger"
                    disabled={!reason || busy}
                    onClick={submit}
                >
                    Cancel order
                </button>
            </div>
        </DeskDialog>
    );
}

/* ---------- deleting ---------- */

export function DeleteDialog({
    order,
    onClose,
    onDeleted,
}: {
    order: Order | null;
    onClose: () => void;
    onDeleted: () => void;
}) {
    const [busy, setBusy] = useState(false);

    if (!order) {
        return (
            <DeskDialog
                open={false}
                onClose={onClose}
                title=""
                children={null}
            />
        );
    }

    return (
        <DeskDialog
            open
            onClose={onClose}
            title={`Delete order ${orderNo(order)}?`}
            sub="It disappears from every list and report. This cannot be undone."
            className="d-confirm"
        >
            <div className="two">
                <button type="button" className="btn line" onClick={onClose}>
                    Go back
                </button>
                <button
                    type="button"
                    className="btn danger"
                    disabled={busy}
                    onClick={() => {
                        setBusy(true);
                        router.delete(orders.destroy.url(order.id), {
                            preserveScroll: true,
                            onSuccess: onDeleted,
                            onFinish: () => setBusy(false),
                        });
                    }}
                >
                    Delete order
                </button>
            </div>
        </DeskDialog>
    );
}
