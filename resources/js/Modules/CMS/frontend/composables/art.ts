/* Dish illustrations shown until a product has a photo, ported from the staff UI reference.
   dishArt('curry:#C8641F:meat') returns an SVG string built only from the constants below. */

type Num = number;

const c = (x: Num, y: Num, r: Num, f: string, o = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const e = (x: Num, y: Num, a: Num, b: Num, f: string, o = '') =>
    `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const r = (x: Num, y: Num, w: Num, h: Num, q: Num, f: string, o = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${o}/>`;
const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const s = (d: string, k: string, w: Num, o = '') =>
    `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const rot = (a: Num, x: Num, y: Num, g: string) =>
    `<g transform="rotate(${a} ${x} ${y})">${g}</g>`;
const shade = (h: string, k: number) =>
    '#' +
    [1, 3, 5]
        .map((i) =>
            Math.max(
                0,
                Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * k)),
            )
                .toString(16)
                .padStart(2, '0'),
        )
        .join('');

const GREEN = '#4F8A3C';
const RED = '#C9382B';
const LEMON = '#F6D34A';

const plate = (rim = '#FFFFFF') =>
    c(61, 54, 42, 'rgba(30,40,55,.13)') +
    c(60, 50, 42, rim) +
    c(60, 50, 32, '#EDF0F3');
const board = () =>
    r(17, 18, 88, 70, 12, 'rgba(30,40,55,.13)') +
    r(16, 14, 88, 70, 12, '#A9703F') +
    r(20, 18, 80, 62, 9, '#BC834E') +
    s('M28 32H70M40 66H92', '#A9703F', 1.5);
const herb = (x: Num, y: Num, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">` +
    c(-3, 0, 3, GREEN) +
    c(3, -1, 3, '#65A34D') +
    c(0, 4, 3, GREEN) +
    '</g>';
const lemon = (x: Num, y: Num, a = 0) =>
    rot(
        a,
        x,
        y,
        p(`M${x - 8} ${y}a8 8 0 0 1 16 0z`, LEMON) +
            s(
                `M${x - 5} ${y - 0.5}a5 5 0 0 1 10 0M${x} ${y - 1}v-4`,
                '#FFF3B5',
                1.2,
            ),
    );
const onion = (x: Num, y: Num) =>
    c(x, y, 6, 'none', 'stroke="#C88AB5" stroke-width="2"') +
    c(x, y, 3, 'none', 'stroke="#E5C4DA" stroke-width="1.5"');
const ricePile = (x: Num, y: Num, a: Num, b: Num, f: string) =>
    e(x, y, a, b, shade(f, 0.9)) +
    e(x, y - 2, a - 2, b - 2, f) +
    [
        [-0.5, -0.2],
        [-0.1, -0.5],
        [0.35, -0.3],
        [-0.3, 0.3],
        [0.15, 0.1],
        [0.5, 0.2],
        [0, 0.55],
    ]
        .map(([u, v], i) =>
            rot(
                i * 37,
                x + u * a,
                y + v * b,
                r(x + u * a - 3, y + v * b - 1, 6, 2, 1, shade(f, 0.84)),
            ),
        )
        .join('');
const prawn = (x: Num, y: Num, a: Num) =>
    rot(
        a,
        x,
        y,
        s(`M${x - 9} ${y + 5}a11 11 0 1 1 17 4`, '#EE7B45', 7) +
            s(
                `M${x - 6} ${y - 3}l4 4M${x + 1} ${y - 7}v5M${x + 8} ${y - 2}l-5 3`,
                '#FBC7A4',
                1.6,
            ) +
            p(`M${x + 6} ${y + 8}l6 7 2-8z`, '#D9542B'),
    );
const drum = (x: Num, y: Num, a: Num, f = '#C6441F') =>
    rot(
        a,
        x,
        y,
        r(x - 2.5, y + 8, 5, 17, 2.5, '#F6EBDD') +
            c(x - 2.5, y + 26, 3.2, '#F6EBDD') +
            c(x + 2.5, y + 26, 3.2, '#F6EBDD') +
            p(
                `M${x} ${y - 18}c13 0 16 14 11 23c-3 6-7 10-11 10s-8-4-11-10c-5-9-2-23 11-23z`,
                f,
            ) +
            s(
                `M${x - 7} ${y - 6}l10-6M${x - 7} ${y + 1}l13-8`,
                shade(f, 0.65),
                2.4,
            ),
    );
const fishAt = (x: Num, y: Num) =>
    p(
        `M${x - 27} ${y}c8-14 30-15 41-2l12-9c-2 6-2 14 0 20l-12-8c-11 13-33 13-41-1z`,
        '#BD7A34',
    ) +
    s(
        `M${x - 10} ${y - 7}l4 13M${x - 2} ${y - 8}l4 14M${x + 6} ${y - 6}l3 10`,
        '#8A5220',
        2,
    ) +
    c(x - 20, y - 1, 1.8, '#3A1E0C');

const ART: Record<string, (...args: string[]) => string> = {
    curry(col = '#C8641F', top = 'herb') {
        const d = shade(col, 0.78);
        const l = shade(col, 1.18);
        const g =
            r(8, 43, 104, 14, 7, '#A9A0AC') +
            c(61, 54, 41, 'rgba(30,40,55,.16)') +
            c(60, 50, 41, '#C9C1CC') +
            c(60, 50, 37, '#E4DEE6') +
            c(60, 50, 33, d) +
            c(60, 51, 31, col) +
            s(
                'M38 42c8-9 22-12 33-7M44 68c10 6 24 5 33-4',
                l,
                2.5,
                'opacity=".7"',
            );
        const toppings: Record<string, () => string> = {
            cream: () =>
                s(
                    'M60 50c4-6 13-3 12 5c-1 10-17 13-24 4c-7-10 3-25 17-24',
                    '#FFF3DF',
                    3.6,
                ) + herb(76, 40),
            meat: () =>
                [
                    [48, 44, 10],
                    [68, 42, -14],
                    [58, 62, 30],
                    [75, 59, 8],
                ]
                    .map(([x, y, a]) =>
                        rot(
                            a,
                            x,
                            y,
                            r(x - 8, y - 6, 16, 12, 5, shade('#8A4A28', 0.9)) +
                                r(x - 6, y - 5, 10, 5, 2.5, '#B26A3E'),
                        ),
                    )
                    .join('') + herb(58, 50),
            cube: () =>
                [
                    [46, 46, 12],
                    [64, 40, -10],
                    [74, 56, 20],
                    [55, 62, -18],
                ]
                    .map(([x, y, a]) =>
                        rot(
                            a,
                            x,
                            y,
                            r(x - 7, y - 7, 14, 14, 3, '#E9D9B4') +
                                r(x - 7, y - 7, 14, 11, 3, '#FFF6DF'),
                        ),
                    )
                    .join('') + herb(60, 51),
            beans: () =>
                [
                    [44, 44],
                    [55, 38],
                    [68, 42],
                    [78, 52],
                    [49, 57],
                    [61, 53],
                    [72, 64],
                    [57, 67],
                ]
                    .map(
                        ([x, y]) =>
                            c(x, y, 6, '#D9A862') +
                            c(x - 1.5, y - 1.5, 2.5, '#F0CD93'),
                    )
                    .join('') + herb(64, 62, 0.9),
            herb: () =>
                herb(50, 44, 1.1) +
                herb(70, 48) +
                herb(58, 62, 0.9) +
                s('M44 56l7 3M72 60l6-4M62 40l5-3', RED, 2.4),
            veg: () =>
                r(42, 42, 14, 8, 4, '#EE8A2E') +
                r(66, 56, 14, 8, 4, '#EE8A2E') +
                c(64, 42, 4, '#7DB34F') +
                c(71, 46, 4, '#7DB34F') +
                c(50, 60, 4, '#7DB34F') +
                r(52, 50, 11, 10, 3, '#F4DFA0') +
                herb(60, 66, 0.9),
            prawn: () =>
                prawn(50, 47, 0) + prawn(71, 55, 150) + herb(60, 64, 0.9),
            fish: () => fishAt(57, 51) + herb(46, 66, 0.8),
        };

        return g + (toppings[top] ?? toppings.herb)();
    },
    naan(kind = '') {
        const g =
            p(
                'M28 74C16 58 40 16 72 13c22-2 30 14 20 31C80 64 44 92 28 74z',
                'rgba(30,40,55,.13)',
                'transform="translate(1 4)"',
            ) +
            p(
                'M28 74C16 58 40 16 72 13c22-2 30 14 20 31C80 64 44 92 28 74z',
                '#DFA656',
            ) +
            p(
                'M32 70C24 58 44 22 72 18c17-2 23 10 15 24C77 58 45 84 32 70z',
                '#F2CB86',
            ) +
            [
                [48, 48, 6],
                [66, 32, 7],
                [76, 46, 4.5],
                [44, 64, 4.5],
                [60, 56, 5],
            ]
                .map(([x, y, q]) =>
                    e(
                        x,
                        y,
                        q,
                        q * 0.7,
                        '#C98439',
                        `transform="rotate(-40 ${x} ${y})"`,
                    ),
                )
                .join('');
        const kinds: Record<string, () => string> = {
            garlic: () =>
                [
                    [54, 40],
                    [70, 42],
                    [52, 58],
                    [80, 30],
                    [40, 60],
                    [64, 48],
                ]
                    .map(([x, y], i) =>
                        i % 2 ? r(x, y, 6, 3, 1.5, '#FFF8E6') : herb(x, y, 0.7),
                    )
                    .join(''),
            sesame: () =>
                [
                    [50, 38],
                    [57, 44],
                    [66, 42],
                    [74, 36],
                    [82, 32],
                    [54, 64],
                    [40, 58],
                    [46, 54],
                    [68, 52],
                    [62, 26],
                    [72, 24],
                ]
                    .map(([x, y], i) =>
                        rot(
                            i * 40,
                            x,
                            y,
                            e(x, y, 2.6, 1.5, i % 3 ? '#FFF6DE' : '#3B2416'),
                        ),
                    )
                    .join(''),
            cheese: () =>
                p(
                    'M42 56c2-14 16-28 30-28c12 0 12 10 4 18c-6 6-4 12-10 12s-4 8-11 10s-14-2-13-12z',
                    '#FFD558',
                ) +
                p('M48 54c3-9 12-19 22-20c6 0 5 5 1 9', '#FFE791') +
                c(58, 52, 2.5, '#EDAF2C') +
                c(66, 42, 2, '#EDAF2C'),
            honey: () =>
                s('M38 62c8-2 2-14 12-16s4-12 14-14s8-8 18-6', '#E28A12', 4.5) +
                s('M38 61c8-2 2-14 12-16s4-12 14-14', '#FFC24A', 1.6),
            butter: () =>
                rot(
                    -18,
                    62,
                    44,
                    r(52, 37, 20, 14, 3, '#F3C73C') +
                        r(52, 37, 20, 10, 3, '#FFE680'),
                ) + e(46, 60, 8, 4, '#FFE39B', 'opacity=".8"'),
        };

        return g + (kinds[kind] ? kinds[kind]() : '');
    },
    flat(n = '1', pale = '') {
        const a = pale ? '#EBCF9E' : '#E0AC5F';
        const b = pale ? '#F5E3C0' : '#F1CB8B';
        const one = (x: Num, y: Num) =>
            c(x, y, 27, shade(a, 0.9)) +
            c(x, y - 1, 26, b) +
            (pale
                ? ''
                : s(
                      `M${x} ${y - 2}c5-4 11 1 9 8c-3 9-18 9-21-2c-3-13 12-21 23-14`,
                      a,
                      2.4,
                  )) +
            [
                [-12, -8],
                [9, -13],
                [13, 9],
                [-6, 13],
            ]
                .map(([u, v]) =>
                    e(x + u, y + v, 4.5, 3, '#BF7D39', 'opacity=".75"'),
                )
                .join('');

        return plate() + (n === '2' ? one(52, 45) + one(68, 56) : one(60, 50));
    },
    rice(col = '#FFFFFF', kind = '') {
        return (
            plate() +
            ricePile(60, 50, 27, 24, col) +
            (kind === 'veg'
                ? (
                      [
                          [48, 42, '#7DB34F'],
                          [66, 38, '#EE8A2E'],
                          [74, 52, '#7DB34F'],
                          [54, 58, '#EE8A2E'],
                          [64, 62, '#F7D65A'],
                          [58, 47, '#F7D65A'],
                      ] as [number, number, string][]
                  )
                      .map(([x, y, f]) => c(x, y, 3.4, f))
                      .join('')
                : herb(60, 46, 0.8))
        );
    },
    biryani(meat = '#C9752F') {
        return (
            plate('#CBD3DC') +
            ricePile(60, 50, 29, 27, '#F0BE5B') +
            (
                [
                    [44, 58, '#E8812C'],
                    [72, 36, '#FFF4D2'],
                    [52, 34, '#E8812C'],
                    [76, 58, '#FFF4D2'],
                ] as [number, number, string][]
            )
                .map(([x, y, f], i) =>
                    rot(i * 50, x, y, r(x - 6, y - 1.6, 12, 3.2, 1.6, f)),
                )
                .join('') +
            rot(
                -12,
                56,
                50,
                r(44, 42, 25, 16, 7, shade(meat, 0.75)) +
                    r(45, 42, 22, 9, 4.5, meat),
            ) +
            e(75, 48, 7, 8.5, '#FFFFFF') +
            c(75, 49, 4, '#F6B62E') +
            herb(60, 66) +
            onion(46, 42)
        );
    },
    skewer(col = '#D2552A', count = '3') {
        const n = Number(count);
        const gap = 13;
        const y0 = 49 - ((n - 1) * gap) / 2;
        let g = board();

        for (let i = 0; i < n; i++) {
            const y = y0 + i * gap;
            g +=
                r(22, y - 1, 76, 2, 1, '#E9D6B6') +
                r(32, y - 5, 54, 10, 5, shade(col, 0.75)) +
                r(32, y - 5, 54, 7, 3.5, col) +
                s(
                    `M42 ${y - 4}l-2 7M54 ${y - 4}l-2 7M66 ${y - 4}l-2 7M77 ${y - 4}l-2 7`,
                    shade(col, 0.6),
                    1.8,
                );
        }

        return g + (n < 4 ? herb(30, 74, 0.9) : '') + lemon(88, 76, -10);
    },
    tikka(col = '#D9552B', count = '4') {
        const pieces =
            count === '2'
                ? [
                      [48, 50, 10],
                      [73, 48, -12],
                  ]
                : [
                      [46, 40, 10],
                      [72, 38, -12],
                      [49, 63, -8],
                      [75, 61, 14],
                  ];

        return (
            plate() +
            pieces
                .map(([x, y, a]) =>
                    rot(
                        a,
                        x,
                        y,
                        r(x - 12, y - 9, 24, 19, 7, shade(col, 0.78)) +
                            r(x - 12, y - 9, 24, 15, 7, col) +
                            s(
                                `M${x - 6} ${y - 5}l4 9M${x + 2} ${y - 6}l4 9`,
                                '#4A2212',
                                2,
                                'opacity=".65"',
                            ),
                    ),
                )
                .join('') +
            lemon(60, 78, 0) +
            herb(60, 50, 0.8)
        );
    },
    mixgrill() {
        const t = (x: Num, y: Num, a: Num, k: string) =>
            rot(
                a,
                x,
                y,
                r(x - 9, y - 7, 18, 14, 5, shade(k, 0.78)) +
                    r(x - 9, y - 7, 18, 11, 5, k),
            );

        return (
            board() +
            r(26, 24, 46, 9, 4.5, '#7F4021') +
            r(26, 37, 46, 9, 4.5, '#96502B') +
            t(38, 62, 8, '#D9552B') +
            t(58, 64, -10, '#EBD29C') +
            drum(86, 44, 18) +
            lemon(78, 76) +
            onion(28, 74)
        );
    },
    prawns() {
        return (
            plate() +
            prawn(46, 42, 0) +
            prawn(72, 40, 40) +
            prawn(48, 64, -40) +
            prawn(74, 62, 130) +
            lemon(60, 78) +
            herb(60, 51, 0.8)
        );
    },
    leg(n = '1') {
        const body =
            n === 'rice'
                ? ricePile(44, 46, 17, 16, '#FFFFFF') +
                  drum(74, 42, 24, '#A9521F') +
                  c(58, 72, 6, '#C22F1C')
                : n === '2'
                  ? drum(47, 44, -14) + drum(72, 46, 18)
                  : drum(60, 45, 30);

        return (
            plate() +
            body +
            lemon(n === '1' ? 38 : 84, n === '1' ? 62 : 70, 20) +
            herb(36, 66, 0.9)
        );
    },
    roll(col = '#D9893B') {
        const one = (y: Num) =>
            r(24, y, 72, 22, 11, '#DDA65C') +
            r(24, y, 72, 17, 8.5, '#F0C886') +
            s(
                `M44 ${y + 3}l-6 14M60 ${y + 3}l-6 14M76 ${y + 3}l-6 14`,
                '#C78B42',
                1.6,
            ) +
            e(94, y + 11, 8, 10.5, '#F5DDB0') +
            e(94, y + 11, 5.5, 8, col) +
            c(93, y + 8, 2.4, GREEN) +
            c(96, y + 14, 2, RED);

        return plate() + rot(-12, 60, 50, one(26) + one(52));
    },
    samosa(n = '1') {
        const t = (x: Num, y: Num, a: Num) =>
            rot(
                a,
                x,
                y,
                p(
                    `M${x} ${y - 21}L${x + 22} ${y + 16}Q${x} ${y + 23} ${x - 22} ${y + 16}z`,
                    '#C98534',
                    'stroke="#C98534" stroke-width="4" stroke-linejoin="round"',
                ) +
                    p(
                        `M${x} ${y - 19}L${x + 18} ${y + 13}Q${x} ${y + 18} ${x - 18} ${y + 13}z`,
                        '#EDB765',
                    ) +
                    s(`M${x} ${y - 18}q-4 18 0 32`, '#C98534', 1.8),
            );

        return (
            plate() +
            (n === '2' ? t(47, 44, -12) + t(73, 54, 14) : t(60, 45, 0)) +
            c(n === '2' ? 46 : 84, 72, 7, '#B93A1E')
        );
    },
    salad() {
        const greens = ['#6FAE45', '#8CC55C', '#4F8A3C'];

        return (
            c(61, 54, 41, 'rgba(30,40,55,.14)') +
            c(60, 50, 41, '#FFFFFF') +
            c(60, 50, 35, '#DDEBD0') +
            [
                [42, 40, 13],
                [60, 32, 13],
                [78, 42, 13],
                [80, 60, 12],
                [64, 70, 13],
                [44, 62, 13],
                [60, 50, 14],
            ]
                .map(
                    ([x, y, q], i) =>
                        c(x, y, q, greens[i % 3]) +
                        s(`M${x - 5} ${y + 4}q5-9 10-7`, '#B8DE8E', 1.6),
                )
                .join('') +
            [
                [50, 46],
                [72, 52],
                [58, 66],
            ]
                .map(
                    ([x, y]) =>
                        c(x, y, 6.5, RED) + c(x - 1.5, y - 1.5, 2.5, '#F0786A'),
                )
                .join('') +
            c(67, 37, 6, '#E4F0C8', 'stroke="#7DB34F" stroke-width="2"') +
            onion(43, 57)
        );
    },
    fries() {
        let g = '';
        [
            [38, -12],
            [45, -7],
            [52, -3],
            [59, 1],
            [66, 4],
            [73, 8],
            [80, 13],
            [48, -10],
            [62, 6],
            [70, 2],
        ].forEach(([x, a], i) => {
            g += rot(
                a,
                x,
                60,
                r(
                    x - 3,
                    16 + ((i * 5) % 12),
                    6.5,
                    48,
                    2,
                    i % 2 ? '#F9CB4D' : '#F2B530',
                ),
            );
        });

        return (
            e(60, 90, 30, 5, 'rgba(30,40,55,.13)') +
            g +
            p('M33 46q27 12 54 0l-6 42q-21 5-42 0z', '#3D4B5C') +
            p('M33 46q27 12 54 0l-1 7q-26 11-52 0z', '#55657A') +
            c(60, 72, 7, '#FFFFFF')
        );
    },
    egg() {
        return (
            plate() +
            p(
                'M36 50c-3-14 12-24 24-20c10-6 26 2 24 16c6 10-4 24-18 22c-12 8-32-2-30-18z',
                '#FFFFFF',
                'stroke="#E9E1EA" stroke-width="2"',
            ) +
            c(59, 50, 11, '#F3A51E') +
            c(56, 46, 3.6, '#FFD77A')
        );
    },
    omelette() {
        return (
            plate() +
            p(
                'M28 54c2-20 22-28 38-25c16 3 27 12 26 25c-10 12-54 14-64 0z',
                '#E9AE2F',
            ) +
            p(
                'M30 51c4-16 22-22 36-19c13 2 22 9 23 19c-14 9-47 10-59 0z',
                '#FBD257',
            ) +
            s('M44 47c6-5 16-7 26-4M56 53c8-2 15-1 20 1', '#D7912090', 2.4) +
            herb(54, 42, 0.8) +
            herb(74, 47, 0.8) +
            c(45, 68, 5, RED) +
            c(55, 71, 5, RED)
        );
    },
    noodle(col = '#E3B04B') {
        return (
            c(61, 54, 41, 'rgba(30,40,55,.14)') +
            c(60, 50, 41, '#3D4B5C') +
            c(60, 50, 36, '#FFF7EC') +
            c(60, 50, 33, shade(col, 0.85)) +
            [0, 1, 2, 3, 4]
                .map((i) =>
                    s(
                        `M${32 + i * 2} ${38 + i * 6}c14-12 22 12 34 0s14-4 ${20 - i * 2} 2`,
                        i % 2 ? col : shade(col, 1.16),
                        4,
                    ),
                )
                .join('') +
            c(50, 62, 4, '#7DB34F') +
            c(72, 64, 4, '#7DB34F') +
            r(62, 38, 14, 8, 4, '#B26A3E') +
            r(44, 46, 13, 7, 3.5, '#B26A3E') +
            s('M74 70l34-42M80 74l32-40', '#8E4B22', 3)
        );
    },
    soup(col = '#C58A3E', kind = '') {
        const body =
            kind === 'ball'
                ? [
                      [48, 44],
                      [68, 42],
                      [58, 60],
                      [76, 58],
                  ]
                      .map(
                          ([x, y]) =>
                              c(x, y, 9, '#8A5A3C') +
                              c(x - 2.5, y - 3, 3.5, '#B5825F'),
                      )
                      .join('') + s('M36 58c8 6 12-2 20 4', '#FFF0CC', 3)
                : [
                      [48, 46, 10],
                      [70, 44, -12],
                      [60, 62, 20],
                  ]
                      .map(([x, y, a]) =>
                          rot(
                              a,
                              x,
                              y,
                              r(x - 10, y - 6, 20, 13, 5, '#6E3519') +
                                  r(x - 10, y - 6, 20, 8, 4, '#9A5530'),
                          ),
                      )
                      .join('');

        return (
            c(61, 54, 41, 'rgba(30,40,55,.14)') +
            c(60, 50, 41, '#FFFFFF') +
            c(60, 50, 34, shade(col, 0.85)) +
            c(60, 51, 32, col) +
            body +
            herb(60, 49) +
            herb(78, 46, 0.7)
        );
    },
    fish(kind = '') {
        return (
            plate() +
            (kind === 'rice'
                ? ricePile(48, 36, 16, 12, '#FFFFFF') + fishAt(59, 60)
                : fishAt(59, 50)) +
            lemon(78, 34, 20) +
            herb(kind === 'rice' ? 84 : 42, kind === 'rice' ? 48 : 70, 0.9)
        );
    },
    fried(col = '#C77A2B') {
        return (
            plate() +
            [
                [46, 40],
                [66, 36],
                [78, 52],
                [64, 64],
                [44, 60],
                [59, 50],
            ]
                .map(([x, y], i) =>
                    rot(
                        i * 33,
                        x,
                        y,
                        r(x - 10, y - 8, 20, 16, 7, shade(col, 0.75)) +
                            r(x - 10, y - 8, 20, 12, 6, col) +
                            c(x - 3, y - 3, 1.6, shade(col, 1.35)) +
                            c(x + 4, y - 1, 1.4, shade(col, 1.35)),
                    ),
                )
                .join('') +
            s('M38 48l9 3M72 44l7-4M54 70l8-2', '#5E9A44', 3.2) +
            s('M70 58l8 3', RED, 3)
        );
    },
    lolli(col = '#CF8733') {
        return (
            plate() +
            [
                [42, 46, -24],
                [60, 40, 0],
                [78, 46, 24],
            ]
                .map(([x, y, a]) =>
                    rot(
                        a,
                        x,
                        y,
                        r(x - 2, y + 6, 4, 24, 2, '#F6EBDD') +
                            c(x, y, 12, shade(col, 0.75)) +
                            c(x, y - 1.5, 10.5, col) +
                            c(x - 4, y - 5, 2.5, shade(col, 1.35)),
                    ),
                )
                .join('') +
            herb(60, 60, 0.9)
        );
    },
    hamburg() {
        return (
            plate() +
            e(52, 52, 21, 16, '#4A2415') +
            e(52, 50, 20, 14, '#7A4127') +
            p(
                'M36 46c8-10 26-9 33 0c-2 6-8 3-11 8s-9-2-13 2s-10-4-9-10z',
                '#A8281B',
            ) +
            ricePile(80, 38, 10, 9, '#FFFFFF') +
            c(78, 60, 5, '#7DB34F') +
            c(84, 55, 4.4, '#7DB34F') +
            r(68, 68, 13, 7, 3.5, '#EE8A2E')
        );
    },
    yogurt(kind = '') {
        return (
            c(61, 54, 35, 'rgba(30,40,55,.14)') +
            c(60, 50, 35, '#3D4B5C') +
            c(60, 50, 29, '#EFE9E2') +
            c(60, 51, 27, kind === 'red' ? '#C5482D' : '#FFFFFF') +
            s(
                'M46 46c6-9 20-9 26-2M50 60c6 5 14 5 20 0',
                kind === 'red' ? '#E87A55' : '#EAE3DC',
                3,
            ) +
            (kind
                ? herb(54, 48) + herb(68, 55, 0.8) + onion(60, 62)
                : p('M60 44c5 3 5 9 0 12c-5-3-5-9 0-12z', '#F2A33A'))
        );
    },
    ice(a = '#F6E7B8', b = '#9DB55B') {
        const scoop = (x: Num, y: Num, f: string) =>
            c(x, y, 16, shade(f, 0.9)) +
            c(x - 1, y - 2, 14.5, f) +
            s(`M${x - 8} ${y - 7}q4-5 9-5`, '#FFFFFF', 2.4, 'opacity=".7"');

        return (
            e(60, 90, 22, 4, 'rgba(30,40,55,.13)') +
            scoop(48, 42, a) +
            scoop(72, 42, b) +
            scoop(60, 28, a) +
            p('M28 48h64c0 20-14 28-32 28s-32-8-32-28z', '#D9DFE6') +
            p('M28 48h64c0 3 0 5-1 8H29c-1-3-1-5-1-8z', '#FFFFFF') +
            r(57, 74, 6, 12, 2, '#D9DFE6') +
            r(44, 84, 32, 5, 2.5, '#D9DFE6') +
            rot(24, 84, 22, r(81, 8, 6, 32, 2, '#D39A4E'))
        );
    },
    glass(col = '#F2A33A', kind = '') {
        const lassi = kind === 'lassi';

        return (
            e(60, 91, 22, 4, 'rgba(30,40,55,.14)') +
            rot(12, 70, 30, r(68, 6, 4.5, 50, 2, '#3D4B5C')) +
            p(
                'M38 22h44l-5 64q-17 5-34 0z',
                '#FFFFFF',
                'stroke="#CBD3DC" stroke-width="2"',
            ) +
            p(
                `M${lassi ? 40 : 40.5} ${lassi ? 28 : 34}h${lassi ? 40 : 39}l-4 50q-16 4-31 0z`,
                col,
            ) +
            (lassi
                ? e(60, 28, 20, 4, shade(col, 0.94)) + herb(54, 26, 0.8)
                : rot(
                      14,
                      52,
                      42,
                      r(46, 36, 12, 12, 3, '#FFFFFF', 'opacity=".5"'),
                  ) +
                  rot(
                      -12,
                      66,
                      50,
                      r(60, 44, 12, 12, 3, '#FFFFFF', 'opacity=".42"'),
                  ) +
                  e(60, 34, 19.5, 3, shade(col, 1.2), 'opacity=".8"')) +
            s('M44 44l3 32', '#FFFFFF', 2.5, 'opacity=".55"')
        );
    },
    mug(col = '#4A2818') {
        return (
            e(58, 88, 34, 5, 'rgba(30,40,55,.14)') +
            e(56, 84, 34, 6, '#FFFFFF') +
            e(56, 83, 24, 3.5, '#EBE3EC') +
            s('M78 48c16-4 16 20-3 20', '#FFFFFF', 7) +
            p('M32 40h48c0 26-6 42-24 42S32 66 32 40z', '#FFFFFF') +
            p('M32 54h48c-1 5-1 8-2 11H34c-1-3-2-6-2-11z', '#3D4B5C') +
            e(56, 40, 24, 6.5, '#EDE5EE') +
            e(56, 41, 20, 4.6, col) +
            s('M48 28c-5-6 5-8 0-15M62 28c-5-6 5-8 0-15', '#CFC2D2', 2.8)
        );
    },
    bottle(col = '#BFE0EE') {
        return (
            e(60, 92, 17, 3.5, 'rgba(30,40,55,.14)') +
            r(54, 6, 12, 9, 2.5, '#3D4B5C') +
            p(
                'M55 15h10c0 9 9 11 9 22v46q0 7-7 7H53q-7 0-7-7V37c0-11 9-13 9-22z',
                col,
            ) +
            r(46, 46, 28, 22, 0, '#FFFFFF') +
            p('M60 50c5 6 6 8 6 10a6 6 0 0 1-12 0c0-2 1-4 6-10z', '#4E9CC0') +
            s('M51 36v5M51 73v9', '#FFFFFF', 2.6, 'opacity=".8"')
        );
    },
    beer() {
        return (
            e(58, 91, 25, 4, 'rgba(30,40,55,.14)') +
            s('M78 42h8q7 0 7 8v14q0 8-7 8h-8', '#E6DCE8', 6) +
            r(36, 28, 43, 60, 6, '#F3B229') +
            s('M46 46v32M57 46v32M68 46v32', '#FFD774', 4) +
            p(
                'M33 34c-3-10 8-15 14-11c4-8 18-8 21 0c8-3 16 3 13 11c0 7-8 6-9 3c-2 6-10 6-12 1c-3 6-11 5-12 0c-4 4-14 4-15-4z',
                '#FFFFFF',
                'stroke="#EDE5EE" stroke-width="1.5"',
            )
        );
    },
};

const cache = new Map<string, string>();

/** The SVG markup for an art spec such as 'curry:#C8641F:meat'. */
export function dishArt(spec: string): string {
    const cached = cache.get(spec);

    if (cached) {
        return cached;
    }

    const [kind, ...args] = spec.split(':');
    const draw = ART[kind] ?? ART.curry;
    const svg = `<svg viewBox="0 0 120 100" aria-hidden="true">${draw(...args)}</svg>`;
    cache.set(spec, svg);

    return svg;
}

/** First matching keyword wins, so the more specific words come first. */
const KEYWORD_ART: [RegExp, string][] = [
    [/ice ?cream/i, 'ice:#F6E7B8:#9DB55B'],
    [/mango lassi/i, 'glass:#F7B733:lassi'],
    [/lassi/i, 'glass:#FBF6EA:lassi'],
    [/beer/i, 'beer'],
    [/water/i, 'bottle:#BFE0EE'],
    [/hot (coffee|milk tea|tea)|chai/i, 'mug:#C58A55'],
    [/coffee/i, 'glass:#3B2115:ice'],
    [/juice|cola|sprite|ale|soda|tea|drink/i, 'glass:#F59A1B:ice'],
    [/yog(h)?urt|raita/i, 'yogurt'],
    [/dessert/i, 'ice:#F6E7B8:#9DB55B'],
    [/cheese naan/i, 'naan:cheese'],
    [/garlic naan/i, 'naan:garlic'],
    [/naan/i, 'naan'],
    [/paratha|chapati|roti/i, 'flat:1'],
    [/biryani/i, 'biryani:#C9752F'],
    [/fried rice/i, 'rice:#EBC47A:veg'],
    [/pulao|rice/i, 'rice:#F7C948'],
    [/noodle|chow/i, 'noodle:#E3B04B'],
    [/soup/i, 'soup:#C58A3E:ball'],
    [/prawn|shrimp/i, 'prawns'],
    [/fish|ikan|lele/i, 'fish'],
    [/tikka/i, 'tikka:#D9552B:4'],
    [/kebab|kabab|seekh|skewer/i, 'skewer:#8B4423:3'],
    [/grill|bbq|tandoor/i, 'mixgrill'],
    [/lollipop/i, 'lolli:#CF8733'],
    [/tandoori|ayam|leg|drum/i, 'leg:1'],
    [/chilli|fried|fry/i, 'fried:#C77A2B'],
    [/hamburg|burger/i, 'hamburg'],
    [/roll|wrap/i, 'roll:#D9893B'],
    [/samosa/i, 'samosa:2'],
    [/fries|chips/i, 'fries'],
    [/omelet/i, 'omelette'],
    [/egg|breakfast/i, 'egg'],
    [/salad|snack|starter/i, 'salad'],
    [/palak|spinach/i, 'curry:#4E7A33:cube'],
    [/butter|cream|malai|korma/i, 'curry:#E8772E:cream'],
    [/chana|daal|dal|bean/i, 'curry:#B8651F:beans'],
    [/paneer|cheese/i, 'curry:#E57A33:cube'],
    [/veg/i, 'curry:#CF8A25:veg'],
    [/chicken|mutton|beef|lamb|meat|curry|masala/i, 'curry:#C8641F:meat'],
];

/** Pick an illustration from the dish's name, falling back to its category's name. */
export function artFor(...names: (string | null | undefined)[]): string {
    for (const name of names) {
        const match = name
            ? KEYWORD_ART.find(([pattern]) => pattern.test(name))
            : undefined;

        if (match) {
            return match[1];
        }
    }

    return 'curry:#C8641F:herb';
}
