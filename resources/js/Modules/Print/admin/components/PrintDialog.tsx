import { router } from '@inertiajs/react';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { DeskDialog } from '@/Modules/Order/admin/components/orders/DeskDialogs';
import { yen } from '@/Modules/Order/admin/composables/orders/desk';
import type { Order } from '@/Modules/Order/admin/types/orders/order';
import printRequests from '@/routes/admin/print-requests';

import { billSlip, kitchenSlip } from '../composables/tickets';
import type { Slip } from '../composables/tickets';
import Ticket, { useReceiptSettings } from './Ticket';

export interface PrintRequest {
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
 * Shows the ticket, then asks the server to print it: the server queues a
 * print job. The paper feeds out while it is sent.
 */
export function PrintDialog({
    job,
    onClose,
}: {
    job: PrintRequest | null;
    onClose: () => void;
}) {
    return job ? <PrintFlow job={job} onClose={onClose} /> : null;
}

function PrintFlow({
    job,
    onClose,
}: {
    job: PrintRequest;
    onClose: () => void;
}) {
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
            printRequests.store.url(slip.order.id),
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
                            <b>Sent to the printer</b>
                            <p className="hint">
                                {copies > 1 ? `${copies} copies. ` : ''}If it
                                doesn’t come out, it waits under Print requests.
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

/** The kitchen's cancel ticket, when the kitchen already has the order. */
export const cancelTicket = (order: Order): PrintRequest | null =>
    (order.rounds ?? []).some((round) => round.is_printed)
        ? { slip: kitchenSlip(order, order.items ?? [], 'cancel') }
        : null;
