import clsx from 'clsx';
import { useSyncExternalStore } from 'react';

import { yen } from '../../composables/format';
import type { TablesApp } from '../../composables/tables/useTablesPage';
import { Icon } from '../Icon';
import { LangSwitch } from '../LangSwitch';

const subscribeToNetwork = (onChange: () => void) => {
    window.addEventListener('online', onChange);
    window.addEventListener('offline', onChange);

    return () => {
        window.removeEventListener('online', onChange);
        window.removeEventListener('offline', onChange);
    };
};

export function TablesView({ app }: { app: TablesApp }) {
    const { t } = app;
    // Orders reach the kitchen through the server, so the printer is reachable while this device is online.
    const online = useSyncExternalStore(
        subscribeToNetwork,
        () => navigator.onLine,
        () => true,
    );

    return (
        <main className="page">
            <header className="top">
                <h1>{t('tables')}</h1>
                <p className={clsx('pstat', { bad: !online })}>
                    <Icon n="printer" />
                    <span>
                        {t('printer')} <b>{t(online ? 'online' : 'offline')}</b>
                    </span>
                </p>
                <LangSwitch value={app.lang} onChange={app.setLang} />
            </header>
            <div className="filters">
                {app.tfilters.map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        className={clsx('chip', 'f-' + f.id, {
                            on: app.tfilter === f.id,
                        })}
                        aria-pressed={app.tfilter === f.id}
                        onClick={() => app.setTfilter(f.id)}
                    >
                        {f.id !== 'all' && <i />}
                        {t(f.id)} <b>{f.n}</b>
                    </button>
                ))}
            </div>
            <div className="board">
                {app.shownTables.map((b) => (
                    <button
                        key={b.id}
                        type="button"
                        className={clsx('tbl', 's-' + b.state, {
                            bag: b.takeout,
                        })}
                        onClick={() => app.openTable(b.id)}
                    >
                        <span className="seat" aria-hidden="true">
                            {!b.takeout && (
                                <>
                                    <i />
                                    <i />
                                    <i />
                                    <i />
                                </>
                            )}
                            <span className="topp">
                                {b.takeout ? <Icon n="bag" /> : b.id}
                            </span>
                        </span>
                        <span className="tinfo">
                            <b className="tname">{app.tname(b.id)}</b>
                            {b.state === 'occupied' ? (
                                <>
                                    <span className="tm">
                                        {app.elapsed(b.since)}
                                    </span>
                                    <span className="ty">{yen(b.sum)}</span>
                                    <span
                                        className={clsx('tw', {
                                            ok: !b.waiting,
                                        })}
                                    >
                                        {b.waiting
                                            ? t('waiting', { n: b.waiting })
                                            : t('allServed')}
                                    </span>
                                </>
                            ) : (
                                <span className="te">
                                    {t(b.takeout ? 'takeoutNone' : 'empty')}
                                </span>
                            )}
                            {b.draft > 0 && (
                                <span className="td">
                                    {t('unsent', { n: b.draft })}
                                </span>
                            )}
                        </span>
                    </button>
                ))}
            </div>
            {!app.shownTables.length && <p className="none">{t('noTables')}</p>}
        </main>
    );
}
