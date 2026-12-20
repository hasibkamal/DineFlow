const PATHS = {
    back: 'M15 5l-7 7 7 7',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20',
    x: 'M6 6l12 12M18 6L6 18',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    note: 'M5 19h4L19 9l-4-4L5 15zM13 7l4 4',
    trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
    tables: 'M4 8h16M6 8v11M18 8v11M9 4h6',
    history: 'M7 3h10v18l-2.5-1.8L12 21l-2.5-1.8L7 21zM10 8h4M10 12h4',
    settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
    printer: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    redo: 'M4 12a8 8 0 1 1 2.5 5.8M4 12l-2-3M4 12l3.5-1.5',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    bag: 'M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2',
    out: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4',
};

export type IconName = keyof typeof PATHS;

export function Icon({ n }: { n: IconName }) {
    return (
        <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
            <path d={PATHS[n]} />
        </svg>
    );
}
