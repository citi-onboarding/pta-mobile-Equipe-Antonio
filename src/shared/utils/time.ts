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
