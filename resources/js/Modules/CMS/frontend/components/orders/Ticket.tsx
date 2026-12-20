import clsx from 'clsx';

import { noteName, stamp, TAKEOUT, yen } from '../../composables/format';
import type { Lang, TextKey } from '../../composables/i18n';
import { tr } from '../../composables/i18n';
import type { TicketJob, TicketOptions } from '../../types/orders/order';

const TITLES: Record<TicketJob['kind'], TextKey> = {
    order: 'kOrder',
    extra: 'kExtra',
    cancel: 'kCancel',
    reprint: 'kReprint',
};

interface TicketProps {
    job: TicketJob;
    opt: TicketOptions;
    lang: Lang;
}

/** The kitchen ticket. Black on white only: thermal printers have no grey. */
export function Ticket({ job, opt, lang }: TicketProps) {
    const k = (key: TextKey) => tr(lang, key);
    const takeout = job.table === TAKEOUT;
    const qty = job.lines.reduce((sum, l) => sum + l.qty, 0);
    const total = job.lines.reduce((sum, l) => sum + l.qty * l.price, 0);

    return (
        <div
            className={clsx('ticket', 'w' + opt.paper, {
                void: job.kind === 'cancel',
            })}
        >
            <p className="tk-kind">{k(TITLES[job.kind])}</p>
            <p className="tk-table">
                <span>{takeout ? '' : k('table')}</span>
                <b className={clsx({ long: takeout })}>
                    {takeout ? k('takeout') : job.table}
                </b>
            </p>
            <dl className="tk-meta">
                {job.no && (
                    <div>
                        <dt>{k('kNo')}</dt>
                        <dd>{job.no}</dd>
                    </div>
                )}
                <div>
                    <dt>{k('kTime')}</dt>
                    <dd>{stamp(job.at)}</dd>
                </div>
                <div>
                    <dt>{k('kStaff')}</dt>
                    <dd>{job.staff}</dd>
                </div>
                {job.reason && (
                    <div>
                        <dt>{k('kReason')}</dt>
                        <dd>{k(job.reason)}</dd>
                    </div>
                )}
            </dl>
            <ul className="tk-lines">
                {job.lines.map((l, i) => (
                    <li key={i}>
                        <span className="tk-q">{l.qty}</span>
                        <span className="tk-n">
                            <b>{l.name}</b>
                            {l.notes.map((n) => (
                                <em key={n}>{noteName(n, lang)}</em>
                            ))}
                            {l.memo && <em>{l.memo}</em>}
                        </span>
                        {opt.prices && (
                            <span className="tk-p">{yen(l.qty * l.price)}</span>
                        )}
                    </li>
                ))}
            </ul>
            <dl className="tk-meta tk-sum">
                <div>
                    <dt>{k('kQty')}</dt>
                    <dd>{qty}</dd>
                </div>
                {opt.prices && (
                    <div className="big">
                        <dt>{k('kTotal')}</dt>
                        <dd>{yen(total)}</dd>
                    </div>
                )}
            </dl>
            <p className="tk-foot">MOMO&apos;s Cafe</p>
        </div>
    );
}
