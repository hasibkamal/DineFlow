import clsx from 'clsx';
import { useRef } from 'react';

import { clock, yen } from '../../composables/format';
import type { TablesApp } from '../../composables/tables/useTablesPage';
import { Dish } from '../Dish';
import { Icon } from '../Icon';
import { LangSwitch } from '../LangSwitch';

export function OrderView({ app }: { app: TablesApp }) {
    const { t } = app;
    const grid = useRef<HTMLElement>(null);
    const query = app.q.trim();

    const pickCat = (id: number | null) => {
        app.setCat(id);
        app.setQ('');
        grid.current?.scrollTo({ top: 0 });
    };

    return (
        <main className="order">
            <header className="ohead">
                <button
                    type="button"
                    className="iconbtn"
                    aria-label={t('back')}
                    onClick={app.backToBoard}
                >
                    <Icon n="back" />
                </button>
                <h1>{app.tname(app.cur)}</h1>
                <div className="sbox">
                    <Icon n="search" />
                    <input
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        value={app.q}
                        placeholder={t('search')}
                        aria-label={t('search')}
                        onChange={(e) => app.setQ(e.target.value)}
                    />
                    {app.q && (
                        <button
                            type="button"
                            className="iconbtn"
                            aria-label={t('clear')}
                            onClick={() => app.setQ('')}
                        >
                            <Icon n="x" />
                        </button>
                    )}
                </div>
                <LangSwitch value={app.lang} onChange={app.setLang} />
            </header>

            <nav className="rail" aria-label={t('categories')}>
                <button
                    type="button"
                    className={clsx({ on: !app.cat })}
                    aria-pressed={!app.cat}
                    onClick={() => pickCat(null)}
                >
                    <span className="allic">
                        <Icon n="grid" />
                    </span>
                    <span>{t('all')}</span>
                </button>
                {app.cats.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        className={clsx({ on: app.cat === c.id, off: !c.n })}
                        aria-pressed={app.cat === c.id}
                        onClick={() => pickCat(c.id)}
                    >
                        <Dish art={c.art} />
                        <span>{app.nm(c)}</span>
                        {query && c.n > 0 && <b className="rn">{c.n}</b>}
                    </button>
                ))}
            </nav>

            <section className="menu" ref={grid}>
                {app.landing ? (
                    <div className="cgrid">
                        {app.cats.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                className="ctile"
                                onClick={() => pickCat(c.id)}
                            >
                                <Dish art={c.art} />
                                <span>
                                    <b>{app.nm(c)}</b>
                                    <small>{t('items', { n: c.n })}</small>
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <>
                        {query && app.shownCount > 0 && (
                            <p className="found" role="status">
                                {t('results', { q: query, n: app.shownCount })}
                            </p>
                        )}
                        {app.groups.map((g) => (
                            <section key={g.id}>
                                <h2>
                                    {app.nm(g)}{' '}
                                    <small>
                                        {t('items', { n: g.items.length })}
                                    </small>
                                </h2>
                                <div className="igrid">
                                    {g.items.map((i) => {
                                        const n = app.inCart(i.id);

                                        return (
                                            <article
                                                key={i.id}
                                                className={clsx('item', {
                                                    in: n,
                                                })}
                                            >
                                                <button
                                                    type="button"
                                                    className="ibody"
                                                    aria-label={`${t('add')} ${app.nm(i)} ${yen(i.price)}`}
                                                    onClick={() =>
                                                        app.add(i.id)
                                                    }
                                                >
                                                    <Dish
                                                        photo={i.image}
                                                        art={app.itemArt(i)}
                                                    />
                                                    <span className="iname">
                                                        {app.nm(i)}
                                                    </span>
                                                    <span className="iprice">
                                                        {i.price === null
                                                            ? t('noPrice')
                                                            : yen(i.price)}
                                                    </span>
                                                </button>
                                                {n ? (
                                                    <div className="stepper">
                                                        <button
                                                            type="button"
                                                            aria-label={`${t('less')} ${app.nm(i)}`}
                                                            onClick={() =>
                                                                app.take(i.id)
                                                            }
                                                        >
                                                            <Icon n="minus" />
                                                        </button>
                                                        <b>{n}</b>
                                                        <button
                                                            type="button"
                                                            aria-label={`${t('more')} ${app.nm(i)}`}
                                                            onClick={() =>
                                                                app.add(i.id)
                                                            }
                                                        >
                                                            <Icon n="plus" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="plus"
                                                        tabIndex={-1}
                                                        aria-hidden="true"
                                                        onClick={() =>
                                                            app.add(i.id)
                                                        }
                                                    >
                                                        <Icon n="plus" />
                                                    </button>
                                                )}
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                        {query && !app.shownCount && (
                            <div className="none">
                                <b>{t('noResults', { q: query })}</b>
                                <span>{t('noResultsHint')}</span>
                            </div>
                        )}
                        {!query && !app.shownCount && (
                            <div className="none">
                                <b>{t('noItems')}</b>
                            </div>
                        )}
                    </>
                )}
            </section>

            <div
                className={clsx('scrim', { open: app.sheet })}
                onClick={() => app.setSheet(false)}
            />
            <OrderPanel app={app} />

            {(app.cartQty > 0 || app.tableRounds.length > 0) && (
                <button
                    type="button"
                    className="cbar"
                    onClick={() => {
                        app.setPanel(app.cartQty ? 'cart' : 'ordered');
                        app.setSheet(true);
                    }}
                >
                    {app.cartQty ? (
                        <>
                            <b className="cn">{app.cartQty}</b>
                            <span>{t('viewOrder')}</span>
                            <b>{yen(app.cartSum)}</b>
                        </>
                    ) : (
                        <>
                            <Icon n="history" />
                            <span>{t('ordered')}</span>
                            <b>{yen(app.tableSum)}</b>
                        </>
                    )}
                </button>
            )}
        </main>
    );
}

function OrderPanel({ app }: { app: TablesApp }) {
    const { t } = app;
    const rounds = app.tableRounds;

    return (
        <aside
            className={clsx('panel', { open: app.sheet })}
            aria-label={app.tname(app.cur)}
        >
            <div className="ptabs">
                <button
                    type="button"
                    className={clsx({ on: app.panel === 'cart' })}
                    aria-pressed={app.panel === 'cart'}
                    onClick={() => app.setPanel('cart')}
                >
                    {t('newOrder')}
                    {app.cartQty > 0 && <b>{app.cartQty}</b>}
                </button>
                <button
                    type="button"
                    className={clsx({ on: app.panel === 'ordered' })}
                    aria-pressed={app.panel === 'ordered'}
                    onClick={() => app.setPanel('ordered')}
                >
                    {t('ordered')}
                    {rounds.length > 0 && <b className="q">{rounds.length}</b>}
                </button>
                <button
                    type="button"
                    className="iconbtn shut"
                    aria-label={t('close')}
                    onClick={() => app.setSheet(false)}
                >
                    <Icon n="x" />
                </button>
            </div>

            {app.panel === 'cart' ? (
                <>
                    {!app.cart.length ? (
                        <div className="none pbody">
                            <b>{t('cartEmpty')}</b>
                            <span>{t('cartHint')}</span>
                        </div>
                    ) : (
                        <ul className="lines pbody">
                            {app.cart.map((l) => {
                                const item = app.itemById.get(l.itemId);

                                if (!item) {
                                    return null;
                                }

                                const note = app.noteText(l);

                                return (
                                    <li key={l.uid}>
                                        <Dish
                                            photo={item.image}
                                            art={app.itemArt(item)}
                                        />
                                        <div className="ltext">
                                            <b>{app.nm(item)}</b>
                                            <span className="lp">
                                                {yen(l.qty * (item.price ?? 0))}
                                            </span>
                                        </div>
                                        <div className="lctl">
                                            <button
                                                type="button"
                                                className={clsx('tool', {
                                                    has: note,
                                                })}
                                                onClick={() => app.openNote(l)}
                                            >
                                                <Icon n="note" />
                                                <span>{note || t('note')}</span>
                                            </button>
                                            <button
                                                type="button"
                                                className="iconbtn"
                                                aria-label={`${t('remove')} ${app.nm(item)}`}
                                                onClick={() =>
                                                    app.removeLine(l)
                                                }
                                            >
                                                <Icon n="trash" />
                                            </button>
                                            <div className="stepper">
                                                <button
                                                    type="button"
                                                    aria-label={t('less')}
                                                    onClick={() =>
                                                        app.step(l, -1)
                                                    }
                                                >
                                                    <Icon n="minus" />
                                                </button>
                                                <b>{l.qty}</b>
                                                <button
                                                    type="button"
                                                    aria-label={t('more')}
                                                    onClick={() =>
                                                        app.step(l, 1)
                                                    }
                                                >
                                                    <Icon n="plus" />
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    {app.cart.length > 0 && (
                        <footer className="pfoot">
                            <div className="sum">
                                <span>
                                    {t('total')}
                                    <small>
                                        {t('count', { n: app.cartQty })}
                                    </small>
                                </span>
                                <b>{yen(app.cartSum)}</b>
                            </div>
                            <button
                                type="button"
                                className="btn go wide"
                                onClick={app.confirmCart}
                            >
                                {t(rounds.length ? 'sendMore' : 'send')}
                            </button>
                            <button
                                type="button"
                                className="btn text"
                                onClick={app.clearCart}
                            >
                                {t('clearCart')}
                            </button>
                        </footer>
                    )}
                </>
            ) : (
                <>
                    {!rounds.length ? (
                        <div className="none pbody">
                            <b>{t('noOrdered')}</b>
                        </div>
                    ) : (
                        <div className="pbody rounds">
                            {rounds.map(({ o, n }) => (
                                <section
                                    key={o.id}
                                    className={clsx('round', {
                                        gone: app.roundState(o) === 'cancelled',
                                    })}
                                >
                                    <h3>
                                        {t('round', { n })}
                                        <small>{clock(o.at)}</small>
                                        {o.orderNo && (
                                            <small className="rno">
                                                {t('orderNo', { n: o.orderNo })}
                                            </small>
                                        )}
                                    </h3>
                                    <ul>
                                        {o.lines.map((l) => (
                                            <li
                                                key={l.id}
                                                className={clsx({
                                                    gone: !app.left(l),
                                                })}
                                            >
                                                <button
                                                    type="button"
                                                    className={clsx('serve', {
                                                        on: l.served,
                                                    })}
                                                    disabled={!app.left(l)}
                                                    aria-pressed={l.served}
                                                    aria-label={`${t('markServed')} ${l.name}`}
                                                    onClick={() =>
                                                        app.setServed(l)
                                                    }
                                                >
                                                    <Icon n="check" />
                                                </button>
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
                                                {l.itemId !== null && (
                                                    <button
                                                        type="button"
                                                        className="iconbtn"
                                                        aria-label={`${t('reorderOne')} ${l.name}`}
                                                        onClick={() =>
                                                            app.reorder(
                                                                [l],
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        <Icon n="redo" />
                                                    </button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="ract">
                                        <button
                                            type="button"
                                            className="btn line"
                                            onClick={() => app.reorder(o.lines)}
                                        >
                                            <Icon n="redo" />
                                            {t('reorder')}
                                        </button>
                                        {app.orderQty(o) > 0 && (
                                            <button
                                                type="button"
                                                className="btn line red"
                                                onClick={() =>
                                                    app.openCancel(o)
                                                }
                                            >
                                                {t('cancelItems')}
                                            </button>
                                        )}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}
                    {rounds.length > 0 && (
                        <footer className="pfoot">
                            <div className="sum">
                                <span>{t('tableTotal')}</span>
                                <b>{yen(app.tableSum)}</b>
                            </div>
                            <button
                                type="button"
                                className="btn main wide"
                                onClick={() => {
                                    app.setPanel('cart');
                                    app.setSheet(false);
                                }}
                            >
                                <Icon n="plus" />
                                {t('addMore')}
                            </button>
                        </footer>
                    )}
                </>
            )}
        </aside>
    );
}
