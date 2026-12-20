import { usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    PAPER,
    clock,
    fDate,
    how,
    METHODS,
    yen,
} from '../../composables/orders/desk';
import type { Slip } from '../../composables/orders/desk';

interface Store {
    name?: string | null;
    address?: string | null;
    phone?: string | null;
    copyright?: string | null;
}

/** The restaurant's name and contact lines, from the shared settings. */
export function useStore(): Store {
    return (
        usePage<{ configuration?: { configuration?: Store } }>().props
            .configuration?.configuration ?? {}
    );
}

const KIND: Record<Slip['kind'], string> = {
    kitchen: 'KITCHEN ORDER',
    cancel: 'CANCEL',
    bill: 'Guest bill',
    receipt: 'Receipt',
};

/**
 * A receipt-printer ticket: black on white only, so it prints the same on a
 * thermal printer as on screen.
 */
export default function Ticket({ slip }: { slip: Slip }) {
    const store = useStore();
    const storeName = store.name || 'DineFlow';
    const paper = PAPER === 58 ? 'w58' : 'w80';

    if (slip.kind === 'kitchen' || slip.kind === 'cancel') {
        return (
            <div
                className={clsx(
                    'ticket',
                    paper,
                    slip.kind === 'cancel' && 'void',
                )}
            >
                <p className="tk-kind">
                    {slip.extra ? 'EXTRA ORDER' : KIND[slip.kind]}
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
                        </li>
                    ))}
                </ul>
                <p className="tk-foot">{storeName}</p>
            </div>
        );
    }

    const pay = slip.pay;
    const paid = pay ? pay.cash + pay.card + pay.paypay : 0;
    const change = pay && slip.got > pay.cash ? slip.got - pay.cash : 0;

    return (
        <div className={`ticket ${paper}`}>
            <p className="tk-store">{storeName}</p>
            {store.address ? (
                <p className="tk-center">{store.address}</p>
            ) : null}
            {store.phone ? <p className="tk-center">{store.phone}</p> : null}
            <p className="tk-kind">{KIND[slip.kind]}</p>
            <div className="tk-box">
                <p className="big">
                    {slip.tname}
                    <span style={{ float: 'right', fontSize: 14 }}>
                        {fDate(slip.at)} {clock(slip.at)}
                    </span>
                </p>
                <p>Order {slip.no}</p>
                <p>Staff {slip.staff}</p>
            </div>
            <ul className="bl">
                {slip.lines.map((line, index) => (
                    <li key={index}>
                        <span>
                            {line.name}
                            <small>
                                {line.qty} × {yen(line.price)}
                            </small>
                        </span>
                        <b>{yen(line.qty * line.price)}</b>
                    </li>
                ))}
            </ul>
            <ul className="bl">
                <li>
                    <b style={{ fontSize: 18 }}>Total</b>
                    <b style={{ fontSize: 22 }}>{yen(slip.total)}</b>
                </li>
                {slip.taxes.map((tax) => (
                    <li key={tax.rate}>
                        <small>
                            {tax.rate}% taxable {yen(tax.amount)}
                        </small>
                        <small>tax incl. {yen(tax.tax)}</small>
                    </li>
                ))}
            </ul>
            {slip.kind === 'receipt' && pay ? (
                <ul className="bl">
                    {METHODS.filter(([key]) => pay[key]).map(([key, label]) => (
                        <li key={key}>
                            <span>
                                {label}
                                {key === 'cash' && slip.got > pay.cash
                                    ? ` (received ${yen(slip.got)})`
                                    : ''}
                            </span>
                            <span>{yen(pay[key])}</span>
                        </li>
                    ))}
                    {how(slip.order).includes('+') ? (
                        <li>
                            <span>Paid</span>
                            <span>{yen(paid)}</span>
                        </li>
                    ) : null}
                    <li>
                        <span>Change</span>
                        <span>{yen(change)}</span>
                    </li>
                </ul>
            ) : null}
            <div className="tk-foot">
                <p>
                    <b>Thank You</b>
                </p>
                {store.copyright ? <p>{store.copyright}</p> : null}
            </div>
        </div>
    );
}
