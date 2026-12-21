import { Head, router } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { DeskDialog } from '@/Modules/Order/admin/components/orders/DeskDialogs';
import dailyClose from '@/routes/admin/reports/daily-close';

import { CloseTicket } from '../../components/CloseTicket';
import { dayLabel, yen } from '../../composables/reports';
import type { DailyClose } from '../../types/reports';

interface DaySales {
    orders: number;
    total: number;
    cash: number;
    card: number;
    paypay: number;
    uber: number;
}

interface Props {
    date: string;
    today: string;
    sales: DaySales;
    openOrders: number;
    close: DailyClose | null;
    denominations: number[];
    defaultOpeningCash: number;
}

const toCount = (value: string): string => value.replace(/\D/g, '').slice(0, 6);

/**
 * End of day: check the day's sales, count the cash in the drawer, compare it with what
 * should be there, then save and print the close slip.
 */
export default function DailyCloseReport(props: Props) {
    const [printing, setPrinting] = useState(false);

    return (
        <>
            <Head title="Daily close" />
            {/* A new date starts a fresh count. */}
            <CloseForm
                key={props.date}
                {...props}
                onSaved={() => setPrinting(true)}
            />
            <DeskDialog
                open={printing && props.close !== null}
                onClose={() => setPrinting(false)}
                title="Daily close"
                sub={dayLabel(props.date)}
                className="d-print"
            >
                {props.close ? (
                    <>
                        <div className="slot od-print-root">
                            <CloseTicket close={props.close} />
                        </div>
                        <button
                            type="button"
                            className="btn go wide"
                            onClick={() => window.print()}
                        >
                            <NavIcon name="printer" className="ic" />
                            Print
                        </button>
                    </>
                ) : null}
            </DeskDialog>
        </>
    );
}

DailyCloseReport.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

function CloseForm({
    date,
    today,
    sales,
    openOrders,
    close,
    denominations,
    defaultOpeningCash,
    onSaved,
}: Props & { onSaved: () => void }) {
    const [opening, setOpening] = useState(
        String(close?.opening_cash ?? defaultOpeningCash),
    );
    const [counts, setCounts] = useState<Record<number, string>>(() =>
        Object.fromEntries(
            denominations.map((denom) => [
                denom,
                close?.counts[denom] ? String(close.counts[denom]) : '',
            ]),
        ),
    );
    const [note, setNote] = useState(close?.note ?? '');
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const counted = denominations.reduce(
        (sum, denom) => sum + denom * Number(counts[denom] || 0),
        0,
    );
    const expected = sales.cash + Number(opening || 0);
    const difference = counted - expected;

    const changeDate = (value: string) => {
        if (value) {
            router.get(dailyClose.index.url({ query: { date: value } }));
        }
    };

    const save = () => {
        setSaving(true);
        router.post(
            dailyClose.store.url(),
            {
                date,
                opening_cash: Number(opening || 0),
                counts: Object.fromEntries(
                    denominations
                        .filter((denom) => Number(counts[denom] || 0) > 0)
                        .map((denom) => [denom, Number(counts[denom])]),
                ),
                note: note.trim() || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setErrors({});
                    onSaved();
                },
                onError: (bag) => setErrors(bag),
                onFinish: () => setSaving(false),
            },
        );
    };

    const firstError = Object.values(errors)[0];

    return (
        <div className="od dclose transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
            <section className="card">
                <h2>1. Check the sales</h2>
                <label>
                    Date
                    <input
                        className="mt-1.5"
                        type="date"
                        value={date}
                        max={today}
                        onChange={(e) => changeDate(e.target.value)}
                    />
                </label>
                <dl className="kv">
                    <div>
                        <dt>Orders</dt>
                        <dd>{sales.orders}</dd>
                    </div>
                    <div>
                        <dt>Cash</dt>
                        <dd>{yen(sales.cash)}</dd>
                    </div>
                    <div>
                        <dt>Card</dt>
                        <dd>{yen(sales.card)}</dd>
                    </div>
                    <div>
                        <dt>PayPay</dt>
                        <dd>{yen(sales.paypay)}</dd>
                    </div>
                    <div className="b">
                        <dt>Sales</dt>
                        <dd>{yen(sales.total)}</dd>
                    </div>
                </dl>
                {openOrders > 0 ? (
                    <p className="warn">
                        <NavIcon name="requests" className="ic" />
                        <span>
                            {openOrders}{' '}
                            {openOrders === 1 ? 'order is' : 'orders are'} still
                            open
                        </span>
                    </p>
                ) : null}
                {close ? (
                    <p className="hint">
                        Closed by {close.closed_by ?? 'someone'} at{' '}
                        {close.closed_at?.slice(11, 16)}. Saving again replaces
                        it.
                    </p>
                ) : null}
                <label>
                    Opening cash in the drawer
                    <input
                        className="mt-1.5"
                        inputMode="numeric"
                        value={opening}
                        onChange={(e) =>
                            setOpening(
                                e.target.value.replace(/\D/g, '').slice(0, 9),
                            )
                        }
                    />
                </label>
            </section>

            <section className="card">
                <h2>2. Count the cash</h2>
                <ul className="coins">
                    {denominations.map((denom) => (
                        <li key={denom}>
                            <label htmlFor={`c${denom}`}>
                                ¥{denom.toLocaleString('en-US')}
                            </label>
                            <span>×</span>
                            <input
                                id={`c${denom}`}
                                inputMode="numeric"
                                placeholder="0"
                                value={counts[denom] ?? ''}
                                onChange={(e) =>
                                    setCounts({
                                        ...counts,
                                        [denom]: toCount(e.target.value),
                                    })
                                }
                            />
                            <b>{yen(denom * Number(counts[denom] || 0))}</b>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="card">
                <h2>3. Compare and print</h2>
                <dl className="kv">
                    <div>
                        <dt>Should be in the drawer</dt>
                        <dd>{yen(expected)}</dd>
                    </div>
                    <div>
                        <dt>Counted</dt>
                        <dd>{yen(counted)}</dd>
                    </div>
                    <div
                        className={clsx(
                            'b',
                            counted > 0 && difference < 0 && 'bad',
                            counted > 0 && difference >= 0 && 'good',
                        )}
                    >
                        <dt>Difference</dt>
                        <dd>
                            {counted > 0
                                ? `${difference > 0 ? '+' : ''}${yen(difference)}`
                                : '–'}
                        </dd>
                    </div>
                </dl>
                <label>
                    Note
                    <input
                        className="mt-1.5"
                        maxLength={80}
                        placeholder="Optional"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </label>
                {firstError ? <p className="err">{firstError}</p> : null}
                <button
                    type="button"
                    className="btn go wide"
                    disabled={counted === 0 || saving}
                    onClick={save}
                >
                    <NavIcon name="printer" className="ic" />
                    Save and print
                </button>
            </section>
        </div>
    );
}
