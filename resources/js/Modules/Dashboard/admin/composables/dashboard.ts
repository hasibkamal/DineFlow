export const MON = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

const WDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** A Y-m-d date as a local day (new Date('Y-m-d') would read it as UTC). */
export const localDay = (day: string): Date => {
    const [y, m, d] = day.split('-').map(Number);

    return new Date(y, m - 1, d);
};

/** Thu */
export const weekday = (day: string): string => WDAY[localDay(day).getDay()];

/** Thu 24 Dec */
export const dayLong = (day: string): string => {
    const d = localDay(day);

    return `${WDAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
};
