import { router } from '@inertiajs/react';
import clsx from 'clsx';
import { useState } from 'react';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import {
    cancelTicket,
    PrintDialog,
} from '@/Modules/Print/admin/components/PrintDialog';
import type { PrintRequest } from '@/Modules/Print/admin/components/PrintDialog';
import { useReceiptSettings } from '@/Modules/Print/admin/components/Ticket';
import {
    billSlip,
    kitchenSlip,
} from '@/Modules/Print/admin/composables/tickets';
import orders from '@/routes/admin/orders';
import {
    clock,
    deskStatus,
    fDate,
    isUber,
    METHODS,
    payOf,
    lineQty,
    linePrice,
    orderNo,
    roundsOf,
    STATUS_LABEL,
    staffName,
    nameOf,
    total,
    yen,
} from '../../composables/orders/desk';
import type { Option, Order } from '../../types/orders/order';
import { CancelDialog, DeleteDialog, PayDialog } from './DeskDialogs';
import type { PayJob } from './DeskDialogs';

/** What the order desk can do with an order: the row buttons and the panel use it. */
export interface DeskActions {
    open: (order: Order) => void;
    kitchen: (order: Order, roundId?: number | null) => void;
    bill: (order: Order) => void;
    receipt: (order: Order) => void;
    pay: (order: Order, edit?: boolean) => void;
    cancel: (order: Order) => void;
    decline: (order: Order) => void;
    remove: (order: Order) => void;
}

export interface DeskState {
    detail: Order | null;
    print: PrintRequest | null;
    pay: PayJob | null;
    cancel: Order | null;
    remove: Order | null;
}

/** The desk's dialogs and the details panel, and the actions that open them. */
export function useOrderDesk(list: Order[] = [], initial: Order | null = null) {
    const settings = useReceiptSettings();
    const [state, setState] = useState<DeskState>({
        detail: initial,
        print: null,
        pay: null,
        cancel: null,
        remove: null,
    });

    const set = (patch: Partial<DeskState>) =>
        setState((current) => ({ ...current, ...patch }));

    const actions: DeskActions = {
        open: (order) => set({ detail: order }),
        kitchen: (order, roundId = null) => {
            const groups = roundsOf(order);
            const index = groups.findIndex(
                (group) => group.round?.id === roundId,
            );
            const items =
                roundId !== null && index >= 0
                    ? groups[index].items
                    : (order.items ?? []);

            set({
                print: {
                    slip: kitchenSlip(order, items, 'kitchen', {
                        extra: roundId !== null && index > 0,
                        roundId,
                    }),
                },
            });
        },
        bill: (order) =>
            set({
                print: {
                    slip: billSlip(order, 'bill', 0, payOf(order), settings),
                },
            }),
        receipt: (order) =>
            set({
                print: {
                    slip: billSlip(order, 'receipt', 0, payOf(order), settings),
                    seg: true,
                },
            }),
        pay: (order, edit = false) => set({ pay: { order, edit } }),
        cancel: (order) => set({ cancel: order }),
        decline: (order) =>
            router.post(
                orders.declineCancel.url(order.id),
                {},
                { preserveScroll: true, preserveState: true },
            ),
        remove: (order) => set({ remove: order }),
    };

    /* The open panel follows the reloaded list. */
    const fresh =
        state.detail && list.find((order) => order.id === state.detail?.id);
    const current: DeskState = fresh ? { ...state, detail: fresh } : state;

    return { state: current, set, actions };
}

/** The panel and the dialogs; put it once on a page that uses useOrderDesk. */
export function OrderDesk({
    desk,
    reasons,
    page = false,
}: {
    desk: ReturnType<typeof useOrderDesk>;
    reasons: Option[];
    /** The order's own page: the panel sits in the page, not in a drawer. */
    page?: boolean;
}) {
    const { state, set, actions } = desk;
    const settings = useReceiptSettings();

    return (
        <>
            {page ? null : (
                <div
                    className={clsx('od dim2', state.detail && 'open')}
                    onClick={() => set({ detail: null })}
                />
            )}
            {page && state.detail ? (
                <DetailsPanel order={state.detail} actions={actions} page />
            ) : null}
            {page ? null : (
                <DetailsPanel
                    order={state.detail}
                    actions={actions}
                    onClose={() => set({ detail: null })}
                />
            )}
            <PrintDialog
                job={state.print}
                onClose={() => set({ print: null })}
            />
            <PayDialog
                job={state.pay}
                onClose={() => set({ pay: null })}
                onPaid={(order, pay, got) =>
                    set({
                        pay: null,
                        detail: page ? state.detail : null,
                        print: state.pay?.edit
                            ? null
                            : {
                                  slip: billSlip(
                                      order,
                                      'receipt',
                                      got,
                                      pay,
                                      settings,
                                  ),
                                  paid: true,
                                  auto: settings.auto_print_receipt,
                              },
                    })
                }
            />
            <CancelDialog
                order={state.cancel}
                reasons={reasons}
                onClose={() => set({ cancel: null })}
                onCancelled={(order) =>
                    set({
                        cancel: null,
                        detail: page ? state.detail : null,
                        print: cancelTicket(order),
                    })
                }
            />
            <DeleteDialog
                order={state.remove}
                onClose={() => set({ remove: null })}
                onDeleted={() => set({ remove: null, detail: null })}
            />
        </>
    );
}

/** The slide-in order details: what was ordered, when, by whom and how it was paid. */
export function DetailsPanel({
    order,
    actions,
    onClose,
    page = false,
}: {
    order: Order | null;
    actions: DeskActions;
    onClose?: () => void;
    page?: boolean;
}) {
    return (
        <aside
            className={clsx('od det', order && 'open', page && 'page')}
            aria-hidden={!order}
        >
            {order ? (
                <PanelBody
                    key={order.id}
                    order={order}
                    actions={actions}
                    onClose={onClose}
                />
            ) : null}
        </aside>
    );
}

function PanelBody({
    order,
    actions,
    onClose,
}: {
    order: Order;
    actions: DeskActions;
    onClose?: () => void;
}) {
    const [editing, setEditing] = useState(false);
    const [qty, setQty] = useState<Record<number, number>>({});
    const [busy, setBusy] = useState(false);

    const status = deskStatus(order);
    const groups = roundsOf(order);
    const uber = isUber(order);
    const pay = payOf(order);
    const changed = Object.keys(qty).length > 0;
    const shown = (id: number, fallback: number) => qty[id] ?? fallback;
    const editTotal = (order.items ?? []).reduce(
        (sum, item) => sum + shown(item.id, lineQty(item)) * linePrice(item),
        0,
    );

    const save = () => {
        setBusy(true);
        router.put(
            orders.items.update.url(order.id),
            {
                items: Object.entries(qty).map(([id, quantity]) => ({
                    id: Number(id),
                    quantity,
                })),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setEditing(false);
                    setQty({});
                },
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <>
            <header>
                <div>
                    <h2>{nameOf(order)}</h2>
                    <p>{orderNo(order)}</p>
                </div>
                <span className={`st s-${status}`}>{STATUS_LABEL[status]}</span>
                {onClose ? (
                    <button
                        type="button"
                        className="iconbtn"
                        aria-label="Close"
                        onClick={onClose}
                    >
                        <NavIcon name="close" className="ic" />
                    </button>
                ) : null}
            </header>

            <div className="db">
                {order.order_status === 'cancel-request' ? (
                    <p className="warn">
                        <span>Staff asked to cancel this order.</span>
                        <button
                            type="button"
                            className="lnk"
                            onClick={() => actions.decline(order)}
                        >
                            Decline
                        </button>
                    </p>
                ) : null}

                <dl className="kv">
                    <div>
                        <dt>Ordered</dt>
                        <dd>
                            {fDate(order.order_date ?? order.created_at)}{' '}
                            {clock(order.order_date ?? order.created_at)}
                        </dd>
                    </div>
                    <div>
                        <dt>Staff</dt>
                        <dd>{staffName(order)}</dd>
                    </div>
                    {status === 'completed' ? (
                        <div>
                            <dt>Paid</dt>
                            <dd>
                                {fDate(order.paid_at ?? order.order_date)}{' '}
                                {clock(order.paid_at ?? order.order_date)}
                            </dd>
                        </div>
                    ) : null}
                    {status === 'completed' && pay
                        ? METHODS.filter(([key]) => pay[key]).map(
                              ([key, label]) => (
                                  <div key={key}>
                                      <dt>{label}</dt>
                                      <dd>{yen(pay[key])}</dd>
                                  </div>
                              ),
                          )
                        : null}
                    {status === 'cancelled' ? (
                        <div>
                            <dt>Cancelled</dt>
                            <dd>{order.cancel_reason ?? '—'}</dd>
                        </div>
                    ) : null}
                </dl>

                {groups.map((group, index) => (
                    <section className="rd" key={group.round?.id ?? 'rest'}>
                        <h3>
                            Order {index + 1}
                            <small>{clock(group.round?.created_at)}</small>
                            {group.round && status === 'pending' ? (
                                <small
                                    className={
                                        group.round.is_printed ? 'okk' : 'wait'
                                    }
                                >
                                    {group.round.is_printed
                                        ? 'Printed'
                                        : 'Waiting for print'}
                                </small>
                            ) : null}
                            {group.round &&
                            !editing &&
                            status !== 'cancelled' ? (
                                <button
                                    type="button"
                                    className="btn line sm"
                                    onClick={() =>
                                        actions.kitchen(
                                            order,
                                            group.round?.id ?? null,
                                        )
                                    }
                                >
                                    <NavIcon name="printer" className="ic" />
                                    Kitchen
                                </button>
                            ) : null}
                        </h3>
                        <ul>
                            {group.items.map((item) => {
                                const q = shown(item.id, lineQty(item));

                                return (
                                    <li
                                        key={item.id}
                                        className={q === 0 ? 'gone' : ''}
                                    >
                                        {editing ? (
                                            <span className="stepper">
                                                <button
                                                    type="button"
                                                    aria-label="One less"
                                                    disabled={q <= 0}
                                                    onClick={() =>
                                                        setQty({
                                                            ...qty,
                                                            [item.id]: q - 1,
                                                        })
                                                    }
                                                >
                                                    <NavIcon
                                                        name="minus"
                                                        className="ic"
                                                    />
                                                </button>
                                                <b>{q}</b>
                                                <button
                                                    type="button"
                                                    aria-label="One more"
                                                    onClick={() =>
                                                        setQty({
                                                            ...qty,
                                                            [item.id]: q + 1,
                                                        })
                                                    }
                                                >
                                                    <NavIcon
                                                        name="plus"
                                                        className="ic"
                                                    />
                                                </button>
                                            </span>
                                        ) : (
                                            <span className="q">{q}</span>
                                        )}
                                        <span className="n">
                                            {item.product_name ??
                                                'Removed product'}
                                            <small>
                                                {yen(linePrice(item))}
                                            </small>
                                        </span>
                                        <span className="a">
                                            {yen(q * linePrice(item))}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
                {uber ? (
                    <p className="hint">
                        Uber sales are entered as a daily total, without items
                    </p>
                ) : null}
            </div>

            <footer>
                <div className="sum">
                    <span>Total</span>
                    <b>{yen(editing ? editTotal : total(order))}</b>
                </div>

                {editing ? (
                    <div className="two">
                        <button
                            type="button"
                            className="btn line"
                            onClick={() => {
                                setEditing(false);
                                setQty({});
                            }}
                        >
                            Discard changes
                        </button>
                        <button
                            type="button"
                            className="btn main"
                            disabled={!changed || busy}
                            onClick={save}
                        >
                            Save order
                        </button>
                    </div>
                ) : null}

                {!editing && status === 'pending' ? (
                    <>
                        <button
                            type="button"
                            className="btn go wide"
                            onClick={() => actions.pay(order)}
                        >
                            Take payment
                        </button>
                        <div className="two">
                            <button
                                type="button"
                                className="btn line"
                                onClick={() => actions.bill(order)}
                            >
                                <NavIcon name="printer" className="ic" />
                                Guest bill
                            </button>
                            <button
                                type="button"
                                className="btn line"
                                onClick={() => actions.kitchen(order)}
                            >
                                <NavIcon name="printer" className="ic" />
                                Kitchen
                            </button>
                            <button
                                type="button"
                                className="btn line"
                                onClick={() => setEditing(true)}
                            >
                                <NavIcon name="edit" className="ic" />
                                Edit order
                            </button>
                            <button
                                type="button"
                                className="btn line red"
                                onClick={() => actions.cancel(order)}
                            >
                                <NavIcon name="close" className="ic" />
                                Cancel order
                            </button>
                        </div>
                    </>
                ) : null}

                {!editing && status === 'completed' ? (
                    <>
                        <button
                            type="button"
                            className="btn main wide"
                            onClick={() => actions.receipt(order)}
                        >
                            <NavIcon name="printer" className="ic" />
                            Print receipt
                        </button>
                        <div className="two">
                            {uber ? null : (
                                <button
                                    type="button"
                                    className="btn line"
                                    onClick={() => actions.kitchen(order)}
                                >
                                    <NavIcon name="printer" className="ic" />
                                    Kitchen
                                </button>
                            )}
                            <button
                                type="button"
                                className="btn line"
                                onClick={() => actions.pay(order, true)}
                            >
                                Change payment
                            </button>
                            <button
                                type="button"
                                className="btn line red"
                                onClick={() => actions.remove(order)}
                            >
                                <NavIcon name="trash" className="ic" />
                                Delete order
                            </button>
                        </div>
                    </>
                ) : null}

                {status === 'cancelled' ? (
                    <button
                        type="button"
                        className="btn line red wide"
                        onClick={() => actions.remove(order)}
                    >
                        <NavIcon name="trash" className="ic" />
                        Delete order
                    </button>
                ) : null}
            </footer>
        </>
    );
}
