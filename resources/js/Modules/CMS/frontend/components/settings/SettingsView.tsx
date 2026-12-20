import clsx from 'clsx';
import type { FormEvent } from 'react';

import type { SettingsApp } from '../../composables/settings/useSettingsPage';
import { Icon } from '../Icon';
import { LangSwitch } from '../LangSwitch';

const PAPERS = [58, 80] as const;

export function SettingsView({ app }: { app: SettingsApp }) {
    const { t, pw, setPw } = app;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        app.changePw();
    };

    return (
        <main className="page">
            <header className="top">
                <h1>{t('settings')}</h1>
            </header>
            <div className="sets">
                <section>
                    <h2>{t('language')}</h2>
                    <LangSwitch value={app.lang} onChange={app.setLang} />
                </section>
                <section>
                    <h2>{t('ticketSet')}</h2>
                    <div className="row">
                        <span>{t('paper')}</span>
                        <div className="seg">
                            {PAPERS.map((x) => (
                                <button
                                    key={x}
                                    type="button"
                                    className={clsx({
                                        on: app.opt.paper === x,
                                    })}
                                    aria-pressed={app.opt.paper === x}
                                    onClick={() =>
                                        app.setOpt((o) => ({ ...o, paper: x }))
                                    }
                                >
                                    {x} mm
                                </button>
                            ))}
                        </div>
                    </div>
                    <label className="row">
                        <span>{t('prices')}</span>
                        <input
                            type="checkbox"
                            role="switch"
                            className="sw"
                            checked={app.opt.prices}
                            onChange={(e) =>
                                app.setOpt((o) => ({
                                    ...o,
                                    prices: e.target.checked,
                                }))
                            }
                        />
                    </label>
                </section>
                <section>
                    <h2>{t('account')}</h2>
                    <p>{app.staffName}</p>
                    <form onSubmit={submit} noValidate>
                        <label htmlFor="pa">{t('curPw')}</label>
                        <input
                            id="pa"
                            type="password"
                            autoComplete="current-password"
                            value={pw.current}
                            aria-invalid={Boolean(pw.errors.current_password)}
                            onChange={(e) =>
                                setPw((f) => ({
                                    ...f,
                                    current: e.target.value,
                                }))
                            }
                        />
                        {pw.errors.current_password && (
                            <p className="err" role="alert">
                                {pw.errors.current_password}
                            </p>
                        )}
                        <label htmlFor="pb">{t('newPw')}</label>
                        <input
                            id="pb"
                            type="password"
                            autoComplete="new-password"
                            value={pw.next}
                            aria-invalid={Boolean(pw.errors.password)}
                            onChange={(e) =>
                                setPw((f) => ({ ...f, next: e.target.value }))
                            }
                        />
                        <label htmlFor="pc">{t('pwConfirm')}</label>
                        <input
                            id="pc"
                            type="password"
                            autoComplete="new-password"
                            value={pw.confirm}
                            onChange={(e) =>
                                setPw((f) => ({
                                    ...f,
                                    confirm: e.target.value,
                                }))
                            }
                        />
                        {pw.errors.password && (
                            <p className="err" role="alert">
                                {pw.errors.password}
                            </p>
                        )}
                        <button
                            className="btn main"
                            disabled={
                                pw.busy ||
                                !pw.current ||
                                !pw.next ||
                                !pw.confirm
                            }
                        >
                            {t('changePw')}
                        </button>
                    </form>
                    {app.canAccessAdmin && (
                        <a className="btn line" href="/admin/dashboard/core">
                            {t('administration')}
                        </a>
                    )}
                    <button
                        type="button"
                        className="btn line red"
                        onClick={app.logout}
                    >
                        <Icon n="out" />
                        {t('signOut')}
                    </button>
                </section>
            </div>
        </main>
    );
}
