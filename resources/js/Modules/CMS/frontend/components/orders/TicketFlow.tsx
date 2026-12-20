import clsx from 'clsx';

import type { TextKey } from '../../composables/i18n';
import type { DialogApp } from '../../composables/orders/useRoundDialogs';
import { Icon } from '../Icon';
import { Ticket } from './Ticket';

/** Ticket preview, then the kitchen print animation and its result. */
interface TicketFlowProps {
    app: DialogApp & {
        /** Close the flow; for a sent order, optionally go back to the tables board. */
        endFlow: (toBoard?: boolean) => void;
    };
}

export function TicketFlow({ app }: TicketFlowProps) {
    const { t, flow } = app;

    if (!flow) {
        return null;
    }

    const isOrder = flow.type === 'order';
    const doneTitle: TextKey =
        flow.step === 'printing'
            ? 'printing'
            : flow.type === 'cancel'
              ? 'printedCancel'
              : 'printed';

    return (
        <div
            className="over"
            onClick={(e) =>
                e.target === e.currentTarget &&
                app.canClose &&
                app.setFlow(null)
            }
        >
            <div
                className={clsx('dialog', 'flow', 'f-' + flow.step)}
                role="dialog"
                aria-modal="true"
                tabIndex={-1}
                aria-label={t('ticketTitle')}
            >
                {flow.step === 'ticket' ? (
                    <header>
                        <div>
                            <h2>{t('ticketTitle')}</h2>
                            <p>
                                {t(
                                    flow.type === 'reprint'
                                        ? 'deviceprint'
                                        : flow.type === 'cancel'
                                          ? 'cancelLocal'
                                          : 'ticketLead',
                                )}
                            </p>
                        </div>
                        <button
                            type="button"
                            className="iconbtn"
                            aria-label={t('close')}
                            onClick={() => app.setFlow(null)}
                        >
                            <Icon n="x" />
                        </button>
                    </header>
                ) : (
                    <header className="pmsg" role="status">
                        <span className="pic">
                            <Icon
                                n={flow.step === 'done' ? 'check' : 'printer'}
                            />
                        </span>
                        <div>
                            <h2>{t(doneTitle)}</h2>
                            <p>
                                {app.tname(flow.job.table)}
                                {flow.job.no &&
                                    app.mid + t('orderNo', { n: flow.job.no })}
                            </p>
                        </div>
                    </header>
                )}
                <div className="slot">
                    <div className="feed">
                        <Ticket job={flow.job} opt={app.opt} lang={app.lang} />
                    </div>
                </div>
                {flow.err && (
                    <p className="err" role="alert">
                        {t(flow.err)}
                    </p>
                )}
                <footer>
                    {flow.step === 'ticket' && flow.type === 'reprint' && (
                        <>
                            <button
                                type="button"
                                className="btn line"
                                onClick={() => app.setFlow(null)}
                            >
                                {t('close')}
                            </button>
                            <button
                                type="button"
                                className="btn go"
                                onClick={app.devicePrint}
                            >
                                <Icon n="printer" />
                                {t('deviceprint')}
                            </button>
                        </>
                    )}
                    {flow.step === 'ticket' && flow.type !== 'reprint' && (
                        <>
                            <button
                                type="button"
                                className="btn line"
                                onClick={() => app.setFlow(null)}
                            >
                                {t('fix')}
                            </button>
                            <button
                                type="button"
                                className="btn go"
                                disabled={flow.busy}
                                onClick={app.confirmFlow}
                            >
                                <Icon n="printer" />
                                {t('ticketGo')}
                            </button>
                        </>
                    )}
                    {flow.step === 'done' && (
                        <>
                            <button
                                type="button"
                                className="btn text"
                                onClick={app.devicePrint}
                            >
                                {t('deviceprint')}
                            </button>
                            {isOrder ? (
                                <>
                                    <button
                                        type="button"
                                        className="btn line"
                                        onClick={() => app.endFlow()}
                                    >
                                        {t('stay')}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn main"
                                        onClick={() => app.endFlow(true)}
                                    >
                                        {t('toTables')}
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className="btn main"
                                    onClick={() => app.endFlow()}
                                >
                                    {t('done')}
                                </button>
                            )}
                        </>
                    )}
                </footer>
            </div>
        </div>
    );
}
