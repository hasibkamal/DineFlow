/** Returns the input as a string, or an empty string when it is null/undefined. */
export const ensureString = (val: unknown): string =>
    val == null ? '' : String(val);

export const MAX_CREDIT_AMOUNT = 9999999999999.99;

/** Decimal places those same decimal(15,2) columns keep; extras are rounded away on save. */
export const MAX_CREDIT_DECIMALS = 2;

/** Longest credit period the backend accepts, in days. */
export const MAX_CREDIT_PERIOD_DAYS = 365;

export function isValidAmountInput(
    value: string,
    max: number,
    maxDecimals: number = MAX_CREDIT_DECIMALS,
): boolean {
    if (value === '') {
        return true;
    }

    const parsed = Number(value);

    if (Number.isNaN(parsed) || parsed > max) {
        return false;
    }

    const decimals = value.split('.')[1] ?? '';

    return decimals.length <= maxDecimals;
}

/** Whole-number counterpart of `isValidAmountInput`, for fields like a credit period in days. */
export function isValidWholeNumberInput(value: string, max: number): boolean {
    return isValidAmountInput(value, max, 0);
}

/** Returns an inclusive array of integers from `start` to `end`. */
export function range(start: number, end: number): number[] {
    const length = end - start + 1;

    return length <= 0
        ? []
        : Array.from({ length }, (_, index) => start + index);
}

/** Composes an optional external handler with an internal one; both are invoked, external first. */
export function createEventHandler<Args extends unknown[]>(
    externalHandler?: (...args: Args) => void,
    internalHandler?: (...args: Args) => void,
) {
    return (...args: Args) => {
        externalHandler?.(...args);
        internalHandler?.(...args);
    };
}
