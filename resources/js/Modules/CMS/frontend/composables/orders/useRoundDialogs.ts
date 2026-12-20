import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { store as ordersStore } from '@/routes/orders';

import type {
    CancelReason,
    Round,
    ServerRound,
    TicketJob,
} from '../../types/orders/order';
import type { TextKey } from '../i18n';
import type { StaffCore } from '../useStaffCore';
import { left } from './rounds';

interface CancelBox {
    round: Round;
    reason: CancelReason;
    pick: number[];
}

export interface Flow {
    type: 'order' | 'cancel' | 'reprint';
    job: TicketJob;
    step: 'ticket' | 'printing' | 'done';
    busy: boolean;
    err: TextKey | null;
    /** The cart lines an order flow sends to the server. */
    submit?: { product_id: number; quantity: number }[];
    /** The order item ids and quantities a cancel flow marks as cancelled. */
    cancel?: { lineId: number; qty: number }[];
}

interface DialogOptions {
    /** Another dialog of the page, such as the kitchen note, is open. */
    otherModal?: boolean;
    /** What Escape closes when neither the cancel nor the ticket dialog is open. */
    onEscape?: () => void;
}

/** How long the ticket takes to "feed" out of the printer in the animation. */
const PRINT_ANIMATION_MS = 1500;

/** The cancel dialog and the ticket preview / kitchen print flow, shared by the tables and orders pages. */
export function useRoundDialogs(core: StaffCore, options: DialogOptions = {}) {
    /* ---------- cancel (kept on this device) ---------- */
    const [cancelBox, setCancelBox] = useState<CancelBox | null>(null);
    const openCancel = (round: Round) =>
        setCancelBox({
            round,
            reason: 'rMistake',
            pick: round.lines.map(() => 0),
        });
    const cancelQty = cancelBox ? cancelBox.pick.reduce((a, b) => a + b, 0) : 0;
    const cancelAll = () =>
        setCancelBox((b) => b && { ...b, pick: b.round.lines.map(left) });
    const setPick = (index: number, value: number) =>
        setCancelBox(
            (b) =>
                b && {
                    ...b,
                    pick: b.pick.map((v, i) => (i === index ? value : v)),
                },
        );
    const setReason = (reason: CancelReason) =>
        setCancelBox((b) => b && { ...b, reason });

    /* ---------- ticket and kitchen print ---------- */
    const [flow, setFlow] = useState<Flow | null>(null);
    const start = (
        type: Flow['type'],
        job: TicketJob,
        extra: Partial<Flow> = {},
    ) =>
        setFlow({
            type,
            job,
            step: 'ticket',
            busy: false,
            err: null,
            ...extra,
        });

    const cancelGo = () => {
        if (!cancelBox) {
            return;
        }

        const { round, reason, pick } = cancelBox;
        const picked = round.lines
            .map((l, i) => ({ l, qty: pick[i] }))
            .filter((x) => x.qty > 0);
        start(
            'cancel',
            {
                kind: 'cancel',
                table: round.table,
                no: round.orderNo,
                at: Date.now(),
                staff: core.staffName,
                reason,
                lines: picked.map(({ l, qty }) => ({
                    name: l.name,
                    price: l.price,
                    qty,
                    notes: [],
                    memo: '',
                })),
            },
            { cancel: picked.map(({ l, qty }) => ({ lineId: l.id, qty })) },
        );
        setCancelBox(null);
    };

    const reprint = (o: Round) =>
        start('reprint', {
            kind: 'reprint',
            table: o.table,
            no: o.orderNo,
            at: o.at,
            staff: o.staff,
            lines: o.lines.filter(left).map((l) => ({
                name: l.name,
                price: l.price,
                qty: left(l),
                notes: [],
                memo: '',
            })),
        });

    const sendOrder = (current: Flow) => {
        const table = current.job.table;
        setFlow({ ...current, busy: true, err: null });
        router.post(
            ordersStore.url(),
            { table_number: table, lines: current.submit ?? [] },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (page) => {
                    const sent = (
                        page.props.rounds as ServerRound[] | undefined
                    )?.find((r) => r.table === table);
                    core.setTableDraft(table, () => []);
                    core.setNow(Date.now());
                    setFlow(
                        (f) =>
                            f && {
                                ...f,
                                busy: false,
                                step: 'printing',
                                job: {
                                    ...f.job,
                                    no: sent?.order_no ?? null,
                                    at: sent?.at
                                        ? Date.parse(sent.at)
                                        : Date.now(),
                                },
                            },
                    );
                    setTimeout(
                        () =>
                            setFlow((f) =>
                                f?.step === 'printing'
                                    ? { ...f, step: 'done' }
                                    : f,
                            ),
                        PRINT_ANIMATION_MS,
                    );
                },
                onError: () =>
                    setFlow(
                        (f) => f && { ...f, busy: false, err: 'saveFailed' },
                    ),
            },
        );
    };

    const confirmFlow = () => {
        if (!flow || flow.busy) {
            return;
        }

        if (flow.type === 'order') {
            sendOrder(flow);

            return;
        }

        if (flow.type === 'cancel') {
            core.setMarks((m) => {
                const next = { ...m };

                for (const { lineId, qty } of flow.cancel ?? []) {
                    next[lineId] = {
                        ...next[lineId],
                        cancelled: (next[lineId]?.cancelled ?? 0) + qty,
                    };
                }

                return next;
            });
            setFlow({ ...flow, step: 'done' });
        }
    };

    const devicePrint = () => window.print();
    const canClose = Boolean(flow && flow.step === 'ticket' && !flow.busy);

    /* ---------- focus and keyboard while a dialog is open ---------- */
    const modal = Boolean(flow || cancelBox || options.otherModal);
    const before = useRef<Element | null>(null);
    useEffect(() => {
        if (modal) {
            before.current = document.activeElement;
            requestAnimationFrame(() =>
                document
                    .querySelector<HTMLElement>('.staff-app .dialog')
                    ?.focus(),
            );
        } else if (
            before.current instanceof HTMLElement &&
            before.current.isConnected
        ) {
            before.current.focus();
        }
    }, [modal]);

    const { onEscape } = options;
    useEffect(() => {
        const onKey = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') {
                if (cancelBox) {
                    setCancelBox(null);
                } else if (canClose) {
                    setFlow(null);
                } else if (!flow) {
                    onEscape?.();
                }
            }

            if (ev.key === 'Tab' && modal) {
                const focusable = [
                    ...document.querySelectorAll<HTMLElement>(
                        '.staff-app .dialog button:not(:disabled), .staff-app .dialog input',
                    ),
                ];

                if (!focusable.length) {
                    return;
                }

                const active = document.activeElement as HTMLElement | null;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (
                    !active ||
                    !focusable.includes(active) ||
                    (!ev.shiftKey && active === last)
                ) {
                    ev.preventDefault();
                    first.focus();
                } else if (ev.shiftKey && active === first) {
                    ev.preventDefault();
                    last.focus();
                }
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [cancelBox, canClose, flow, modal, onEscape]);

    return {
        cancelBox,
        setCancelBox,
        openCancel,
        cancelQty,
        cancelAll,
        setPick,
        setReason,
        cancelGo,
        flow,
        setFlow,
        start,
        reprint,
        confirmFlow,
        devicePrint,
        canClose,
        modal,
    };
}

export type RoundDialogs = ReturnType<typeof useRoundDialogs>;

/** What the cancel and ticket dialogs need from a page. */
export type DialogApp = StaffCore & RoundDialogs;
