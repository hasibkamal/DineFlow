/** Yen as the menu shows it: ¥1,500, or a dash when there is no price. */
export const yen = (value: string | number | null | undefined): string => {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    return '¥' + Math.round(Number(value)).toLocaleString('ja-JP');
};
