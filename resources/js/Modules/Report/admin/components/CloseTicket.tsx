import { useReceiptSettings } from '@/Modules/Order/admin/components/orders/Ticket';
import {
    clock,
    fDate,
    yen,
} from '@/Modules/Order/admin/composables/orders/desk';

import { dayLabel } from '../composables/reports';
import type { DailyClose } from '../types/reports';

/** The daily close slip, printed on the receipt printer at the end of the day. */
export function CloseTicket({ close }: { close: DailyClose }) {
    const settings = useReceiptSettings();

    return (
        <div className={`ticket w${settings.paper_width}`}>
            <p className="tk-kind">DAILY CLOSE</p>
            <p className="tk-center">
                {settings.restaurant_name}
                <br />
                {dayLabel(close.date)}
            </p>
            <dl className="tk-meta tk-box">
                <div>
                    <dt>Orders</dt>
                    <dd>{close.orders}</dd>
                </div>
                <div>
                    <dt>Cash</dt>
                    <dd>{yen(close.cash)}</dd>
                </div>
                <div>
                    <dt>Card</dt>
                    <dd>{yen(close.card)}</dd>
                </div>
                <div>
                    <dt>PayPay</dt>
                    <dd>{yen(close.paypay)}</dd>
                </div>
                <div>
                    <dt>Of which Uber</dt>
                    <dd>{yen(close.uber)}</dd>
                </div>
                <div className="big">
                    <dt>Sales</dt>
                    <dd>{yen(close.total)}</dd>
                </div>
            </dl>
            <dl className="tk-meta tk-box">
                <div>
                    <dt>Opening cash</dt>
                    <dd>{yen(close.opening_cash)}</dd>
                </div>
                <div>
                    <dt>Should be in the drawer</dt>
                    <dd>{yen(close.expected_cash)}</dd>
                </div>
                <div>
                    <dt>Counted</dt>
                    <dd>{yen(close.counted_cash)}</dd>
                </div>
                <div className="big">
                    <dt>Difference</dt>
                    <dd>
                        {close.difference > 0 ? '+' : ''}
                        {yen(close.difference)}
                    </dd>
                </div>
            </dl>
            {close.note ? <p className="tk-box">{close.note}</p> : null}
            <p className="tk-foot">
                {close.closed_by ?? ''} {fDate(close.closed_at)}{' '}
                {clock(close.closed_at)}
            </p>
        </div>
    );
}
