import clsx from 'clsx';

import { CANCEL_REASONS } from '../../composables/format';
import { left } from '../../composables/orders/rounds';
import type { DialogApp } from '../../composables/orders/useRoundDialogs';
import { Icon } from '../Icon';

export function CancelDialog({ app }: { app: DialogApp }) {
    const { t, cancelBox } = app;

    if (!cancelBox) {
        return null;
    }

    const { round, pick, reason } = cancelBox;

    return (
        <div
            className="over"
            onClick={(e) =>
                e.target === e.currentTarget && app.setCancelBox(null)
            }
        >
            <div
                className="dialog"
                role="dialog"
                aria-modal="true"
                tabIndex={-1}
                aria-label={t('cancelTitle')}
            >
                <header>
                    <div>
                        <h2>{t('cancelTitle')}</h2>
                        <p>
                            {app.tname(round.table)}
                            {round.orderNo &&
                                app.mid + t('orderNo', { n: round.orderNo })}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn text"
                        onClick={app.cancelAll}
                    >
                        {t('cancelAll')}
                    </button>
                </header>
                <ul className="clist">
                    {round.lines.map((l, i) =>
                        left(l) ? (
                            <li key={l.id} className={clsx({ on: pick[i] })}>
                                <span>
                                    <b>{l.name}</b>
                                    <small>×{left(l)}</small>
                                </span>
                                <div className="stepper">
                                    <button
                                        type="button"
                                        disabled={!pick[i]}
                                        aria-label={t('less')}
                                        onClick={() =>
                                            app.setPick(i, pick[i] - 1)
                                        }
                                    >
                                        <Icon n="minus" />
                                    </button>
                                    <b>{pick[i]}</b>
                                    <button
                                        type="button"
                                        disabled={pick[i] >= left(l)}
                                        aria-label={t('more')}
                                        onClick={() =>
                                            app.setPick(i, pick[i] + 1)
                                        }
                                    >
                                        <Icon n="plus" />
                                    </button>
                                </div>
                            </li>
                        ) : null,
                    )}
                </ul>
                <h3>{t('reason')}</h3>
                <div className="chips">
                    {CANCEL_REASONS.map((r) => (
                        <button
                            key={r}
                            type="button"
                            className={clsx('chip', { on: reason === r })}
                            aria-pressed={reason === r}
                            onClick={() => app.setReason(r)}
                        >
                            {t(r)}
                        </button>
                    ))}
                </div>
                <p className="err">{t('cancelLocal')}</p>
                <div className="two">
                    <button
                        type="button"
                        className="btn line"
                        onClick={() => app.setCancelBox(null)}
                    >
                        {t('keep')}
                    </button>
                    <button
                        type="button"
                        className="btn danger"
                        disabled={!app.cancelQty}
                        onClick={app.cancelGo}
                    >
                        {t('cancelGo', { n: app.cancelQty })}
                    </button>
                </div>
            </div>
        </div>
    );
}
