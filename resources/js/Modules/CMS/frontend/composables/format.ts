import type { NoteId } from '../types/tables/table';
import type { Lang } from './i18n';

export const TAKEOUT = 'Take Out';

export const CANCEL_REASONS = [
    'rMistake',
    'rCustomer',
    'rSold',
    'rDelay',
] as const;

export const NOTES: { id: NoteId; en: string; ja: string; cats?: string[] }[] =
    [
        { id: 'mild', ja: '甘口', en: 'Mild' },
        { id: 'medium', ja: '中辛', en: 'Medium' },
        { id: 'hot', ja: '辛口', en: 'Hot' },
        { id: 'vhot', ja: '激辛', en: 'Very hot' },
        { id: 'noonion', ja: '玉ねぎ抜き', en: 'No onion' },
        { id: 'nocori', ja: 'パクチー抜き', en: 'No coriander' },
        { id: 'noice', ja: '氷なし', en: 'No ice', cats: ['drink'] },
        { id: 'first', ja: '先に提供', en: 'Serve first' },
        { id: 'later', ja: '後で提供', en: 'Serve later' },
    ];

export const HEAT: NoteId[] = ['mild', 'medium', 'hot', 'vhot'];
export const TIMING: NoteId[] = ['first', 'later'];

export function noteName(id: NoteId, lang: Lang): string {
    const note = NOTES.find((n) => n.id === id);

    return note ? note[lang] || note.en : id;
}

/** Whether the item's category reads as a drink or dessert, which only takes timing notes. */
export function isDrinkLike(
    categoryName: string | undefined,
): 'drink' | 'dessert' | null {
    if (!categoryName) {
        return null;
    }

    if (/drink|beverage|juice|tea|coffee|lassi/i.test(categoryName)) {
        return 'drink';
    }

    return /dessert|sweet|ice ?cream/i.test(categoryName) ? 'dessert' : null;
}

export const yen = (n: number | null): string =>
    n === null ? '—' : '¥' + Math.round(n).toLocaleString('ja-JP');

const pad = (n: number) => String(n).padStart(2, '0');

export const clock = (t: number): string => {
    const d = new Date(t);

    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const stamp = (t: number): string => {
    const d = new Date(t);

    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${clock(t)}`;
};

/** Full-width/half-width, case and hiragana/katakana are treated as the same when searching. */
export const norm = (s: string): string =>
    s
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[ぁ-ゖ]/g, (ch) =>
            String.fromCharCode(ch.charCodeAt(0) + 0x60),
        )
        .replace(/[\s・]/g, '');

/** Read and write the screen's own settings in localStorage, ignoring storage errors. */
export const store = {
    get<T>(key: string, fallback: T): T {
        try {
            const value = localStorage.getItem('momo.' + key);

            return value === null ? fallback : (JSON.parse(value) as T);
        } catch {
            return fallback;
        }
    },
    set(key: string, value: unknown): void {
        try {
            localStorage.setItem('momo.' + key, JSON.stringify(value));
        } catch {
            // Private mode or a full quota: the setting just isn't remembered.
        }
    },
};
