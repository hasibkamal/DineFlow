import clsx from 'clsx';
import { useState } from 'react';

export interface BarRow {
    /** Under the column. */
    label: string;
    /** In the tooltip. */
    long: string;
    /** One value per series. */
    v: number[];
}

export interface BarSeries {
    name: string;
    /** The colour class: s1 (blue), s0 (grey) or s2 (orange). */
    c: 's0' | 's1' | 's2';
}

/** A round top for the axis: 1, 1.5, 2, 3, 4, 5, 6 or 8 times a power of ten. */
const niceTop = (max: number): number => {
    const m = Math.max(1, max);
    const e = Math.pow(10, Math.floor(Math.log10(m)));

    return (
        [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * e).find((x) => x >= m) ??
        m
    );
};

/**
 * A column chart with side-by-side or stacked series, a three-line axis and a tooltip on
 * hover, focus or tap.
 */
export function Bars({
    rows,
    series,
    stacked = false,
    fmt,
    axis,
    label,
    totalLabel = 'Total',
}: {
    rows: BarRow[];
    series: BarSeries[];
    stacked?: boolean;
    fmt: (n: number) => string;
    axis?: (n: number) => string;
    label: string;
    totalLabel?: string;
}) {
    const [on, setOn] = useState(-1);
    const sum = (row: BarRow) =>
        stacked ? row.v.reduce((a, b) => a + b, 0) : Math.max(...row.v);
    const top = niceTop(Math.max(0, ...rows.map(sum)));
    const ticks = [1, 0.5, 0].map((k) => k * top);

    return (
        <figure
            className="chart"
            role="group"
            aria-label={label}
            onMouseLeave={() => setOn(-1)}
        >
            {series.length > 1 ? (
                <figcaption className="legend">
                    {series.map((s) => (
                        <span key={s.name}>
                            <i className={s.c} />
                            {s.name}
                        </span>
                    ))}
                </figcaption>
            ) : null}
            <div className="plot">
                <div className="grid" aria-hidden="true">
                    {ticks.map((tick) => (
                        <span
                            key={tick}
                            style={{ bottom: `${(tick / top) * 100}%` }}
                        >
                            <em>{(axis ?? fmt)(tick)}</em>
                        </span>
                    ))}
                </div>
                <div className="cols">
                    {rows.map((row, i) => (
                        <button
                            key={row.label + i}
                            type="button"
                            className={clsx(
                                'col',
                                on === i && 'on',
                                stacked && 'stacked',
                            )}
                            aria-label={`${row.long}: ${series.map((s, j) => `${s.name} ${fmt(row.v[j])}`).join(', ')}`}
                            onMouseEnter={() => setOn(i)}
                            onFocus={() => setOn(i)}
                            onBlur={() => setOn(-1)}
                            onClick={() => setOn(i)}
                        >
                            <span className="stack">
                                {series.map((s, j) => (
                                    <i
                                        key={s.name}
                                        className={s.c}
                                        style={{
                                            height: `${(row.v[j] / top) * 100}%`,
                                        }}
                                    />
                                ))}
                            </span>
                            {on === i ? (
                                <span
                                    className={clsx(
                                        'tip',
                                        i < rows.length * 0.25 && 'l',
                                        i > rows.length * 0.75 && 'r',
                                    )}
                                >
                                    <b>{row.long}</b>
                                    {series.map((s, j) => (
                                        <span key={s.name}>
                                            <i className={s.c} />
                                            {s.name}
                                            <strong>{fmt(row.v[j])}</strong>
                                        </span>
                                    ))}
                                    {stacked && series.length > 1 ? (
                                        <span>
                                            {totalLabel}
                                            <strong>
                                                {fmt(
                                                    row.v.reduce(
                                                        (a, b) => a + b,
                                                        0,
                                                    ),
                                                )}
                                            </strong>
                                        </span>
                                    ) : null}
                                </span>
                            ) : null}
                        </button>
                    ))}
                </div>
            </div>
            <div className="xax" aria-hidden="true">
                {rows.map((row, i) => (
                    <span key={i}>{row.label}</span>
                ))}
            </div>
        </figure>
    );
}

/** ¥25k, ¥1.5M: the short amounts on a chart axis. */
export const shortYen = (n: number): string =>
    n >= 1e6
        ? `¥${+(n / 1e6).toFixed(1)}M`
        : n >= 1000
          ? `¥${Math.round(n / 1000)}k`
          : `¥${n}`;

/** 1,500 */
export const num = (n: number): string => Math.round(n).toLocaleString('en-US');
