import { usePage } from '@inertiajs/react';
import clsx from 'clsx';

import {
    clock,
    fDate,
    METHODS,
    yen,
} from '@/Modules/Order/admin/composables/orders/desk';

import { receiptSettings } from '../composables/tickets';
import type { ReceiptSettings, Slip } from '../composables/tickets';

/** The saved restaurant settings, from the shared configuration. */
export function useReceiptSettings(): ReceiptSettings {
    return receiptSettings(
        usePage<{
            configuration?: {
                configuration?: Partial<Record<keyof ReceiptSettings, unknown>>;
            };
        }>().props.configuration?.configuration,
    );
}

/**
 * A receipt-printer ticket: black on white only, so it prints the same on a
 * thermal printer as on screen. `settings` overrides the saved settings, for
 * the settings preview.
 */
export default function Ticket({
    slip,
    settings,
}: {
    slip: Slip;
    settings?: ReceiptSettings;
}) {
    const saved = useReceiptSettings();
    const set = settings ?? saved;

    if (slip.kind === 'kitchen' || slip.kind === 'cancel') {
        return (
            <div
                className={clsx(
                    'ticket',
                    `w${set.paper_width}`,
                    slip.kind === 'cancel' && 'void',
                )}
            >
                <p className="tk-kind">
                    {slip.kind === 'cancel'
                        ? 'CANCEL'
                        : slip.extra
                          ? 'EXTRA ORDER'
                          : 'KITCHEN ORDER'}
                </p>
                <p className="tk-table">
                    <b className={slip.tname.length > 9 ? 'long2' : ''}>
                        {slip.tname}
                    </b>
                </p>
                <dl className="tk-meta">
                    <div>
                        <dt>Order</dt>
                        <dd>{slip.no}</dd>
                    </div>
                    <div>
                        <dt>Time</dt>
                        <dd>
                            {fDate(slip.at)} {clock(slip.at)}
                        </dd>
                    </div>
                    <div>
                        <dt>Staff</dt>
                        <dd>{slip.staff}</dd>
                    </div>
                </dl>
                <ul className="tk-lines">
                    {slip.lines.map((line, index) => (
                        <li key={index}>
                            <span className="tk-q">{line.qty}</span>
                            <span className="tk-n">
                                <b>{line.name}</b>
                            </span>
                            {set.kitchen_prices ? (
                                <span className="tk-p">
                                    {yen(line.qty * line.price)}
                                </span>
                            ) : null}
                        </li>
                    ))}
                </ul>
                <p className="tk-foot">{set.restaurant_name}</p>
            </div>
        );
    }

    const pay = slip.pay;
    const reduced = slip.lines.some(
        (line) => line.rate !== undefined && line.rate !== set.tax_dine_in,
    );

    return (
        <div className={clsx('ticket', `w${set.paper_width}`)}>
            <p className="tk-store">{set.restaurant_name}</p>
            <p className="tk-kind">
                {slip.kind === 'bill' ? 'Guest bill' : 'Receipt'}
            </p>
            <dl className="tk-meta tk-box">
                <div>
                    <dt>{slip.tname}</dt>
                    <dd>
                        {fDate(slip.at)} {clock(slip.at)}
                    </dd>
                </div>
                <div>
                    <dt>Order</dt>
                    <dd>{slip.no}</dd>
                </div>
                <div>
                    <dt>Staff</dt>
                    <dd>{slip.staff}</dd>
                </div>
            </dl>
            <ul className="bl">
                {slip.lines.map((line, index) => (
                    <li key={index}>
                        <span>
                            {line.name}
                            {line.rate !== undefined &&
                            line.rate !== set.tax_dine_in
                                ? ' *'
                                : ''}
                            <small>
                                {line.qty} × {yen(line.price)}
                            </small>
                        </span>
                        <b>{yen(line.qty * line.price)}</b>
                    </li>
                ))}
            </ul>
            <dl className="tk-meta tk-box">
                <div className="big">
                    <dt>Total</dt>
                    <dd>{yen(slip.total)}</dd>
                </div>
                {slip.taxes.map((tax) => (
                    <div key={tax.rate}>
                        <dt>
                            {tax.rate}% taxable {yen(tax.amount)}
                        </dt>
                        <dd>tax incl. {yen(tax.tax)}</dd>
                    </div>
                ))}
            </dl>
            {slip.kind === 'receipt' && pay ? (
                <dl className="tk-meta tk-box">
                    {METHODS.filter(([key]) => pay[key]).map(([key, label]) => (
                        <div key={key}>
                            <dt>{label}</dt>
                            <dd>
                                {yen(
                                    key === 'cash' && slip.got
                                        ? slip.got
                                        : pay[key],
                                )}
                            </dd>
                        </div>
                    ))}
                    {slip.got ? (
                        <div>
                            <dt>Change</dt>
                            <dd>{yen(Math.max(0, slip.got - pay.cash))}</dd>
                        </div>
                    ) : null}
                </dl>
            ) : null}
            {reduced ? <p>* reduced tax rate</p> : null}
            {set.registration_number ? (
                <p>Registration no. {set.registration_number}</p>
            ) : null}
            {set.receipt_footer || set.receipt_credit ? (
                <p className="tk-foot">
                    {set.receipt_footer}
                    {set.receipt_footer && set.receipt_credit ? <br /> : null}
                    {set.receipt_credit}
                </p>
            ) : null}
        </div>
    );
}
