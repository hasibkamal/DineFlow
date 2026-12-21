import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { router } from '@inertiajs/react';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import orders from '@/routes/admin/orders';
import {
    billSlip,
    bills,
    kitchenSlip,
    METHODS,
    orderNo,
    payOf,
    nameOf,
    total,
    yen,
} from '../../composables/orders/desk';
import type { Method, Pay, Slip } from '../../composables/orders/desk';
import type { Option, Order } from '../../types/orders/order';
import Ticket, { useReceiptSettings } from './Ticket';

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

/* ---------- printing ---------- */

export interface PrintJob {
    slip: Slip;
    title?: string;
    sub?: string;
    /** Completed orders: switch between the receipt and the guest bill. */
    seg?: boolean;
    /** Right after a payment: "Payment saved" with a No receipt button. */
    paid?: boolean;
    /** Send it to the printer straight away (print the receipt automatically after payment). */
    auto?: boolean;
}

type Step = 'ready' | 'printing' | 'done' | 'failed';

const PRINT_TITLE: Record<Slip['kind'], string> = {
    kitchen: 'Print for the kitchen',
    cancel: 'Print the cancel ticket',
    bill: 'Print for the guest',
    receipt: 'Print for the guest',
};

/**
 * Shows the ticket, then asks the server to print it: the print client picks
 * the request up. The paper feeds out while it prints.
 */
export function PrintDialog({
    job,
    onClose,
}: {
    job: PrintJob | null;
    onClose: () => void;
}) {
    return job ? <PrintFlow job={job} onClose={onClose} /> : null;
}

function PrintFlow({ job, onClose }: { job: PrintJob; onClose: () => void }) {
    const settings = useReceiptSettings();
    const [step, setStep] = useState<Step>(job.auto ? 'printing' : 'ready');
    const [copies, setCopies] = useState(1);
    const [kind, setKind] = useState<Slip['kind']>(job.slip.kind);
    const timer = useRef<number | undefined>(undefined);
    const sentAutomatically = useRef(false);

    const slip =
        job.seg && kind !== job.slip.kind
            ? billSlip(
                  job.slip.order,
                  kind as 'bill' | 'receipt',
                  job.slip.got,
                  job.slip.pay,
                  settings,
              )
            : job.slip;

    const print = () => {
        setStep('printing');
        send();
    };

    const send = () => {
        const started = Date.now();
        router.post(
            orders.printRequest.url(slip.order.id),
            {
                kind: slip.kind,
                round_id: slip.roundId ?? null,
                copies,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    timer.current = window.setTimeout(
                        () => setStep('done'),
                        Math.max(0, 1500 - (Date.now() - started)),
                    );
                },
                onError: () => setStep('failed'),
                onHttpException: () => {
                    setStep('failed');

                    return false;
                },
                onNetworkError: () => {
                    setStep('failed');

                    return false;
                },
            },
        );
    };

    useEffect(() => {
        if (job.auto && !sentAutomatically.current) {
            sentAutomatically.current = true;
            send();
        }

        return () => window.clearTimeout(timer.current);
        // Sent once, when the dialog opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const change =
        job.paid && slip.pay && slip.got > slip.pay.cash
            ? slip.got - slip.pay.cash
            : 0;

    let title: string = job.title ?? PRINT_TITLE[slip.kind];
    let sub: string = job.sub ?? 'Check it, then send it to the printer';

    if (job.paid) {
        title = 'Payment saved';
        sub = `Change ${yen(change)}`;
    }

    return (
        <DeskDialog
            open
            onClose={onClose}
            title={step === 'ready' ? title : `${slip.tname}, ${slip.no}`}
            sub={step === 'ready' ? sub : undefined}
            className={clsx('flow', `f-${step}`)}
        >
            {step === 'ready' && job.seg ? (
                <div className="seg full">
                    {(['receipt', 'bill'] as const).map((k) => (
                        <button
                            key={k}
                            type="button"
                            className={kind === k ? 'on' : ''}
                            onClick={() => setKind(k)}
                        >
                            {k === 'receipt' ? 'Receipt' : 'Guest bill'}
                        </button>
                    ))}
                </div>
            ) : null}
            <div className="slot">
                <div className="feed od-print-root">
                    <Ticket slip={slip} />
                </div>
            </div>
            {step === 'ready' ? (
                <footer>
                    <div className="cps">
                        <span>Copies</span>
                        <span className="stepper">
                            <button
                                type="button"
                                aria-label="One copy less"
                                disabled={copies <= 1}
                                onClick={() => setCopies(copies - 1)}
                            >
                                <NavIcon name="minus" className="ic" />
                            </button>
                            <b>{copies}</b>
                            <button
                                type="button"
                                aria-label="One copy more"
                                disabled={copies >= 9}
                                onClick={() => setCopies(copies + 1)}
                            >
                                <NavIcon name="plus" className="ic" />
                            </button>
                        </span>
                    </div>
                    {job.paid ? (
                        <button
                            type="button"
                            className="btn line"
                            onClick={onClose}
                        >
                            No receipt
                        </button>
                    ) : null}
                    <button type="button" className="btn go" onClick={print}>
                        <NavIcon name="printer" className="ic" />
                        Print
                    </button>
                </footer>
            ) : null}
            {step === 'printing' ? (
                <footer className="pmsg">
                    <span className="pic">
                        <NavIcon name="printer" className="ic" />
                    </span>
                    <div>
                        <b>Sending to the printer</b>
                        <p className="hint">
                            Take the ticket when it comes out.
                        </p>
                    </div>
                </footer>
            ) : null}
            {step === 'done' ? (
                <>
                    <footer className="pmsg">
                        <span className="pic">
                            <NavIcon name="check" className="ic" />
                        </span>
                        <div>
                            <b>Printed</b>
                            <p className="hint">
                                {copies > 1 ? `${copies} copies` : '1 copy'}
                            </p>
                        </div>
                    </footer>
                    <button
                        type="button"
                        className="btn main wide"
                        onClick={onClose}
                    >
                        Done
                    </button>
                </>
            ) : null}
            {step === 'failed' ? (
                <>
                    <footer className="pmsg">
                        <span className="pic">
                            <NavIcon name="close" className="ic" />
                        </span>
                        <div>
                            <b>The printer did not respond</b>
                            <p className="hint">
                                Check the paper and the power, then try again.
                            </p>
                        </div>
                    </footer>
                    <button
                        type="button"
                        className="btn go wide"
                        onClick={print}
                    >
                        <NavIcon name="printer" className="ic" />
                        Print again
                    </button>
                    <button
                        type="button"
                        className="btn line wide"
                        onClick={() => window.print()}
                    >
                        Print from this device
                    </button>
                    <button
                        type="button"
                        className="btn text wide"
                        onClick={onClose}
                    >
                        Continue without printing
                    </button>
                </>
            ) : null}
        </DeskDialog>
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

/** The kitchen's cancel ticket, when the kitchen already has the order. */
export const cancelTicket = (order: Order): PrintJob | null =>
    (order.rounds ?? []).some((round) => round.is_printed)
        ? { slip: kitchenSlip(order, order.items ?? [], 'cancel') }
        : null;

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
