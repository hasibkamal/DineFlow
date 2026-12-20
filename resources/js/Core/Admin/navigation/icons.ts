/**
 * Stroke icon paths for the admin shell (24×24 viewBox), from the MOMO's
 * Cafe admin design. Render them with `NavIcon`.
 */
export const navigationIcons: Record<string, string> = {
    dashboard: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
    pending: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',
    requests: 'M12 3l9 17H3zM12 10v4M12 17v.1',
    completed: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5.5-6',
    cancelled: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
    transactions:
        'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.1M18 15v.1',
    products: 'M5 3v7a3 3 0 0 0 6 0V3M8 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8',
    categories: 'M4 4h7l9 9-7 7-9-9zM8 8v.1',
    tables: 'M4 8h16M6 8v11M18 8v11M9 4h6',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-4 2.5-6 6-6s6 2 6 6M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5c2 .8 3 2.7 3 5.5',
    settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
    key: 'M14.5 13a4.5 4.5 0 1 0-4.2-3L3 17.5V21h3.5v-2.5H9V16l2-2M15.5 8.5v.1',
    shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5',
    profile:
        'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.5 3.5-7 8-7s8 2.5 8 7',
    lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
    staff: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    out: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4',
    printer: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'M6 6l12 12M18 6L6 18',
    edit: 'M5 19h4L19 9l-4-4L5 15zM13 7l4 4',
    trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
    bag: 'M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2',
    plus: 'M12 5v14M5 12h14',
    camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    back: 'M15 5l-7 7 7 7',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20',
    minus: 'M5 12h14',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    up: 'M6 15l6-6 6 6',
    down: 'M6 9l6 6 6-6',
};
