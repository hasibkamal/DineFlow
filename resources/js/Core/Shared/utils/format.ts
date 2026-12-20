/**
 * Utility functions for product module
 */

export function formatCurrency(value: number | string): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;

    return new Intl.NumberFormat('en-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 2,
    }).format(num);
}

export function calculateDiscount(price: number, salePrice: number): number {
    if (price === 0) {
        return 0;
    }

    return Math.round(((price - salePrice) / price) * 100);
}

export function isInStock(stock: number): boolean {
    return stock > 0;
}

export function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
