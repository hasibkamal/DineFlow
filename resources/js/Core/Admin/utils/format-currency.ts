/** Currency used when a record carries no currency of its own. Matches the `BDT` default on every currency column in the schema. */
const DEFAULT_CURRENCY = 'BDT';

export function formatCurrency(
    value: number | string,
    currency: string = DEFAULT_CURRENCY,
): string {
    const amount = typeof value === 'string' ? parseFloat(value) : value;

    return (Number.isFinite(amount) ? amount : 0).toLocaleString(undefined, {
        style: 'currency',
        currency: currency || DEFAULT_CURRENCY,
        // Renders the symbol (৳) rather than the ISO code (BDT), matching the storefront.
        currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}
