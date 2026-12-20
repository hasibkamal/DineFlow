import clsx from 'clsx';

import { Dish } from '@/Modules/CMS/frontend/components/Dish';
import { Icon } from '@/Modules/CMS/frontend/components/Icon';
import { LangSwitch } from '@/Modules/CMS/frontend/components/LangSwitch';
import { clock, TAKEOUT, yen } from '@/Modules/CMS/frontend/composables/format';

import type { OrdersApp } from '../../composables/orders/useOrdersPage';

const STATES = ['all', 'stOpen', 'served', 'cancelled'] as const;

export function HistoryView({ app }: { app: OrdersApp }) {
    const { t } = app;
    const pick = app.histPick;

    return (
        <main className="page hist">
            <header className="top">
                <h1>{t('history')}</h1>
                <LangSwitch value={app.lang} onChange={app.setLang} />
            </header>
            <div className="filters">
                <select
                    value={app.hTable}
                    aria-label={t('table')}
                    onChange={(e) => app.setHTable(e.target.value)}
                >
                    <option value="all">{t('allTables')}</option>
                    {app.tables.map((x) => (
                        <option key={x.id} value={x.id}>
                            {app.tname(x.id)}
                        </option>
                    ))}
                </select>
                {STATES.map((s) => (
                    <button
                        key={s}
                        type="button"
                        className={clsx('chip', { on: app.hState === s })}
                        aria-pressed={app.hState === s}
                        onClick={() => app.setHState(s)}
                    >
                        {t(s)}
                    </button>
                ))}
            </div>
            <div className="hcols">
                <ul className="hlist">
                    {app.hist.map((o) => (
                        <li key={o.id}>
                            <button
                                type="button"
                                className={clsx({ on: pick?.id === o.id })}
                                onClick={() => app.setHistOpen(o.id)}
                            >
                                <b className="hb">
                                    {o.table === TAKEOUT ? t('to') : o.table}
                                </b>
                                <span className="hm">
                                    <b>{app.tname(o.table)}</b>
                                    <small>{app.summary(o)}</small>
                                </span>
                                <span className="hr">
                                    <b>{yen(app.orderSum(o))}</b>
                                    <small>{clock(o.at)}</small>
                                </span>
                                <span
                                    className={clsx(
                                        'st',
                                        'st-' + app.roundState(o),
                                    )}
                                >
                                    {t(app.roundState(o))}
                                </span>
                            </button>
                        </li>
                    ))}
                    {!app.hist.length && (
                        <li className="none">{t('noHistory')}</li>
                    )}
                </ul>
                <div
                    className={clsx('scrim', { open: pick })}
                    onClick={() => app.setHistOpen(null)}
                />
                <section className={clsx('hdet', { open: pick })}>
                    {!pick ? (
                        <p className="none">{t('pickOrder')}</p>
                    ) : (
                        <>
                            <header>
                                <div>
                                    <h2>{app.tname(pick.table)}</h2>
                                    <p>
                                        {pick.orderNo &&
                                            t('orderNo', { n: pick.orderNo }) +
                                                app.mid}
                                        {clock(pick.at)}
                                        {app.mid}
                                        {t('staff')} {pick.staff}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    className="iconbtn shut"
                                    aria-label={t('close')}
                                    onClick={() => app.setHistOpen(null)}
                                >
                                    <Icon n="x" />
                                </button>
                            </header>
                            <ul className="dl">
                                {pick.lines.map((l) => {
                                    const item =
                                        l.itemId === null
                                            ? undefined
                                            : app.itemById.get(l.itemId);

                                    return (
                                        <li
                                            key={l.id}
                                            className={clsx({
                                                gone: !app.left(l),
                                            })}
                                        >
                                            <Dish
                                                photo={item?.image}
                                                art={
                                                    item
                                                        ? app.itemArt(item)
                                                        : 'curry:#C8641F:herb'
                                                }
                                            />
                                            <span className="rname">
                                                <b>{l.name}</b>
                                                {l.cancelled > 0 && (
                                                    <small className="canc">
                                                        {t('cancelledN', {
                                                            n: l.cancelled,
                                                        })}
                                                    </small>
                                                )}
                                            </span>
                                            <span className="rq">
                                                ×{app.left(l) || l.qty}
                                            </span>
                                            <span className="lp">
                                                {yen(app.left(l) * l.price)}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                            <footer>
                                <div className="sum">
                                    <span>{t('total')}</span>
                                    <b>{yen(app.orderSum(pick))}</b>
                                </div>
                                <button
                                    type="button"
                                    className="btn main wide"
                                    onClick={() => app.reorder(pick)}
                                >
                                    <Icon n="redo" />
                                    {t('reorder')}
                                </button>
                                {app.orderQty(pick) > 0 && (
                                    <div className="two">
                                        <button
                                            type="button"
                                            className="btn line"
                                            onClick={() => app.reprint(pick)}
                                        >
                                            <Icon n="printer" />
                                            {t('reprint')}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn line red"
                                            onClick={() => app.openCancel(pick)}
                                        >
                                            {t('cancelItems')}
                                        </button>
                                    </div>
                                )}
                            </footer>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
