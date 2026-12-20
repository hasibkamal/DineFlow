/**
 * Client-side mirrors of the limits StoreProductRequest enforces, so an
 * out-of-range value is rejected the moment it's entered instead of only
 * after a round trip to the server.
 */
export const IMAGE_FILE_MAX_BYTES = 2048 * 1024;

export function formatMegabytes(bytes: number): string {
    return `${Math.round(bytes / (1024 * 1024))} MB`;
}

/** The highest price the form accepts, in yen. */
export const PRICE_MAX = 10000000;
