/** Pads a number to two digits, the way `currency.ts` pads cents: 5 → "05". */
const twoDigits = (value: number) => value.toString().padStart(2, "0");

/**
 * Formats the local time of a date as hours and minutes, 24-hour clock:
 * "14:32", "07:05". Built by hand, like `formatCurrency`, so every engine
 * prints the same text.
 */
export function formatClockTime(date: Date): string {
  return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

/** Formats the local date as day and month: "23/11", "05/03". */
export function formatDayMonth(date: Date): string {
  return `${twoDigits(date.getDate())}/${twoDigits(date.getMonth() + 1)}`;
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const isLeapYear = (year: number) =>
  year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Formats a calendar date given as "YYYY-MM-DD" as "DD/MM/AAAA":
 * "2026-11-23" becomes "23/11/2026". The text is rearranged by hand, never
 * through `Date`, so no time zone can move the day.
 *
 * @throws {RangeError} when the string is not "YYYY-MM-DD" or names a day
 * that does not exist ("2026-02-30"): that is a bug upstream, so it is
 * reported instead of shown as another day.
 */
export function formatCalendarDate(isoDate: string): string {
  const match = CALENDAR_DATE.exec(isoDate);
  if (!match) {
    throw new RangeError(`Expected a YYYY-MM-DD date, received "${isoDate}".`);
  }

  const [, year, month, day] = match as unknown as [
    string,
    string,
    string,
    string,
  ];
  const monthNumber = Number(month);
  const dayNumber = Number(day);
  const lastDay =
    monthNumber === 2 && isLeapYear(Number(year))
      ? 29
      : DAYS_IN_MONTH[monthNumber - 1];

  if (lastDay === undefined || dayNumber < 1 || dayNumber > lastDay) {
    throw new RangeError(`"${isoDate}" is not a calendar date.`);
  }

  return `${day}/${month}/${year}`;
}
