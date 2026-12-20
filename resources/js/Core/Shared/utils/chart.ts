import {
    BarController,
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Filler,
    Legend,
    LineController,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip,
} from 'chart.js';
import type {
    ChartType,
    Element,
    Plugin,
    ScriptableContext,
    TooltipPositionerFunction,
} from 'chart.js';

declare module 'chart.js' {
    interface TooltipPositionerMap {
        cursor: TooltipPositionerFunction<ChartType>;
    }

    // Declaration merging requires the original type parameter name, even
    // though these two entries do not vary by chart type.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface PluginOptionsByType<TType extends ChartType> {
        emptyBarBackground?: EmptyBarBackgroundOptions;
        hoverBand?: HoverBandOptions;
    }
}

ChartJS.register(
    BarController,
    BarElement,
    CategoryScale,
    Filler,
    Legend,
    LineController,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip,
);

/** Pins the tooltip to the cursor instead of to the hovered element. */
Tooltip.positioners.cursor = (_items, eventPosition) => eventPosition;

export const CHART_FONT_FAMILY =
    "Inter, ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'";

/** Translucent blue-gray band painted behind a hovered column. */
export const HOVER_BAND_GRADIENT: [string, string] = [
    'rgba(216, 227, 240, 0.4)',
    'rgba(190, 209, 230, 0.5)',
];

/** Vertical rule painted at the hovered point of a line/area chart. */
export const HOVER_RULE_COLOR = 'rgba(177, 185, 196, 0.9)';

/** Gray ramp shared by empty-column slabs and their hover highlight. */
export const EMPTY_COLUMN_GRADIENT: [string, string] = ['#F9FAFB', '#D1D5DB'];

const resolvedColors = new Map<string, string>();

/**
 * Resolves a Tailwind `@theme` color variable to a plain color string.
 *
 * A canvas cannot read CSS variables and Chart.js hands its color values
 * straight to the 2D context, so the declared value is normalised through a
 * scratch context first (`oklch(...)` in, `#rrggbb` out). Only successfully
 * resolved values are cached, so a chart that renders before the stylesheet
 * lands does not pin the fallback for the rest of the session.
 */
export function themeColor(variable: string, fallback: string): string {
    const cached = resolvedColors.get(variable);

    if (cached !== undefined) {
        return cached;
    }

    if (typeof document === 'undefined') {
        return fallback;
    }

    const declared = getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim();
    const context = document.createElement('canvas').getContext('2d');

    if (!declared || !context) {
        return fallback;
    }

    context.fillStyle = fallback;
    context.fillStyle = declared;

    const resolved =
        typeof context.fillStyle === 'string' ? context.fillStyle : fallback;

    resolvedColors.set(variable, resolved);

    return resolved;
}

/** Chart chrome colors, read from the theme at render time. */
export const chartColors = {
    axisLabel: () => themeColor('--color-gray-400', '#90a1b9'),
    gridLine: () => themeColor('--color-gray-200', '#e2e8f0'),
    legendText: () => themeColor('--color-gray-500', '#62748e'),
    markerBorder: () => themeColor('--color-gray-150', '#e9eef5'),
    tooltipBody: () => themeColor('--color-gray-700', '#314158'),
    tooltipBorder: () => themeColor('--color-gray-150', '#e9eef5'),
};

/** Lerps a `#rrggbb` color towards white by `amount` (0-1). */
export function lighten(hex: string, amount: number): string {
    const value = Number.parseInt(hex.slice(1), 16);
    const mix = (shift: number): number => {
        const channel = (value >> shift) & 0xff;

        return Math.round((255 - channel) * amount) + channel;
    };
    const mixed = (1 << 24) | (mix(16) << 16) | (mix(8) << 8) | mix(0);

    return `#${mixed.toString(16).slice(1)}`;
}

/** Expands a `#rrggbb` color into an `rgba()` string at the given alpha. */
export function withAlpha(hex: string, alpha: number): string {
    const value = Number.parseInt(hex.slice(1), 16);
    const channels = [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];

    return `rgba(${channels.join(', ')}, ${alpha})`;
}

/**
 * Shades a column from its base color at the cap to a lighter tone at the
 * foot. The span is the column's own box, derived from the value scale rather
 * than from the element, which is not laid out yet on the first draw.
 */
export function barGradient(color: string, shadeIntensity = 0.14) {
    return (context: ScriptableContext<'bar'>): CanvasGradient | string => {
        const scale = context.chart.scales.y;
        const value = context.parsed?.y;

        if (!scale || typeof value !== 'number') {
            return color;
        }

        const cap = scale.getPixelForValue(value);
        const foot = scale.getPixelForValue(0);

        if (!Number.isFinite(cap) || !Number.isFinite(foot) || cap === foot) {
            return color;
        }

        const gradient = context.chart.ctx.createLinearGradient(
            0,
            cap,
            0,
            foot,
        );

        gradient.addColorStop(0, color);
        gradient.addColorStop(1, lighten(color, shadeIntensity));

        return gradient;
    };
}

interface AreaGradientOptions {
    opacityFrom: number;
    opacityTo: number;
    /** Offset (0-1) the series color holds before it starts fading out. */
    firstStop?: number;
}

/** Fades the series color into white down the height of the plot. */
export function areaGradient(
    color: string,
    { opacityFrom, opacityTo, firstStop = 0 }: AreaGradientOptions,
) {
    return (context: ScriptableContext<'line'>): CanvasGradient | string => {
        const { chartArea, ctx } = context.chart;

        if (!chartArea) {
            return 'transparent';
        }

        const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom,
        );

        gradient.addColorStop(firstStop, withAlpha(color, opacityFrom));
        gradient.addColorStop(1, `rgba(255, 255, 255, ${opacityTo})`);

        return gradient;
    };
}

/** Share of a category slot a single column takes, as a 0-1 fraction. */
export function columnWidth(
    categoryCount: number,
    perCategory: number,
): number {
    const percentage = Math.round(Math.max(1, categoryCount) * perCategory);

    return Math.min(70, Math.max(8, percentage)) / 100;
}

/**
 * Widen the columns as the viewport narrows to hold them near 24px across;
 * below 640px the band is too tight for that, so they just take most of it.
 */
export function responsiveColumnWidth(
    categoryCount: number,
    windowWidth: number,
): number {
    if (windowWidth < 640) {
        return columnWidth(categoryCount, 4.85);
    }

    if (windowWidth < 1280) {
        return columnWidth(categoryCount, 3.15);
    }

    return columnWidth(categoryCount, 2);
}

/**
 * Small count series need an explicit scale: left alone, a 0-3 range gets
 * split into halves and the rounded labels repeat (0, 1, 1, 2, 2, 3).
 *
 * @return array{max?: number, stepSize?: number}
 */
export function wholeNumberScale(data: number[]) {
    const peak = Math.max(0, ...data);

    if (peak > 5) {
        return {};
    }

    return { max: Math.max(1, peak), stepSize: 1 };
}

/** Markers on an area chart stay hidden until their point is hovered. */
export function areaPointStyle(color: string) {
    return {
        pointRadius: 0,
        pointHoverRadius: 3,
        pointHoverBackgroundColor: color,
        pointHoverBorderColor: chartColors.markerBorder(),
        pointHoverBorderWidth: 2,
    };
}

/** Tooltip chrome shared by every dashboard chart. */
export function tooltipStyle() {
    return {
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        borderColor: chartColors.tooltipBorder(),
        borderWidth: 1,
        cornerRadius: 8,
        padding: { top: 8, right: 12, bottom: 8, left: 12 },
        titleColor: 'rgba(15, 23, 42, 0.55)',
        titleFont: { family: CHART_FONT_FAMILY, size: 12, weight: 600 },
        titleMarginBottom: 6,
        bodyColor: chartColors.tooltipBody(),
        bodyFont: { family: CHART_FONT_FAMILY, size: 13 },
        bodySpacing: 4,
        boxWidth: 12,
        boxHeight: 12,
        boxPadding: 6,
        usePointStyle: true,
        caretSize: 7,
    };
}

/** Axis tick styling shared by every dashboard chart. */
export function axisTicks(size: number) {
    return {
        color: chartColors.axisLabel(),
        font: { family: CHART_FONT_FAMILY, size },
    };
}

type ColumnElement = Element<{ x: number; width: number }>;

export interface EmptyBarBackgroundOptions {
    /** Two stops for the slab; omit to disable the plugin for a chart. */
    gradient?: [string, string];
    radius?: number;
}

/**
 * Paints a full-height slab behind every empty column, so a month with no
 * data still reads as a column rather than as a gap. Columns that carry a
 * value are skipped — a slab behind them would only show as a halo.
 */
export const emptyBarBackground: Plugin<'bar', EmptyBarBackgroundOptions> = {
    id: 'emptyBarBackground',
    beforeDatasetsDraw(chart, _args, options) {
        const { chartArea, ctx } = chart;
        const values = chart.data.datasets[0]?.data;

        if (!options.gradient || !chartArea || !values) {
            return;
        }

        const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom,
        );

        gradient.addColorStop(0, options.gradient[0]);
        gradient.addColorStop(1, options.gradient[1]);

        const radius = options.radius ?? 4;
        const height = chartArea.bottom - chartArea.top;

        ctx.save();
        ctx.fillStyle = gradient;

        chart.getDatasetMeta(0).data.forEach((element, index) => {
            const value = values[index];

            if (typeof value !== 'number' || value > 0) {
                return;
            }

            const { x, width } = (element as ColumnElement).getProps(
                ['x', 'width'],
                true,
            );

            if (!Number.isFinite(width) || width <= 0) {
                return;
            }

            ctx.beginPath();
            ctx.roundRect(x - width / 2, chartArea.top, width, height, radius);
            ctx.fill();
        });

        ctx.restore();
    },
};

export interface HoverBandOptions {
    /**
     * Two stops for the column-wide band drawn behind a hovered bar. Omit on
     * line/area charts, which get a 1px rule in `color` instead.
     */
    gradient?: [string, string];
    /** Solid fill for the 1px rule; ignored when `gradient` is set. */
    color?: string;
}

/**
 * Highlights the hovered category behind the data: a column-wide band on bar
 * charts, a 1px rule on line and area charts.
 */
export const hoverBand: Plugin<ChartType, HoverBandOptions> = {
    id: 'hoverBand',
    beforeDatasetsDraw(chart, _args, options) {
        const [active] = chart.getActiveElements();
        const { chartArea, ctx } = chart;

        if (!active || !chartArea) {
            return;
        }

        const element = chart.getDatasetMeta(active.datasetIndex)?.data[
            active.index
        ] as ColumnElement | undefined;

        if (!element) {
            return;
        }

        const { x, width } = element.getProps(['x', 'width'], true);
        let fill: CanvasGradient | string | undefined = options.color;
        let bandWidth = 1;

        if (options.gradient) {
            const gradient = ctx.createLinearGradient(
                0,
                chartArea.top,
                0,
                chartArea.bottom,
            );

            gradient.addColorStop(0, options.gradient[0]);
            gradient.addColorStop(1, options.gradient[1]);

            fill = gradient;
            bandWidth = Number.isFinite(width) ? width : 1;
        }

        if (!fill) {
            return;
        }

        ctx.save();
        ctx.fillStyle = fill;
        ctx.fillRect(
            x - bandWidth / 2,
            chartArea.top,
            bandWidth,
            chartArea.bottom - chartArea.top,
        );
        ctx.restore();
    },
};
