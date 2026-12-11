import { formatClockTime, formatDayMonth } from "./time";

/** Whether two dates fall on the same local calendar day. */
const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Says when data was obtained: "atualizado às 14:32" when that was today,
 * "atualizado em 23/11 às 14:32" otherwise.
 */
export function describeUpdateTime(updatedAt: Date, now: Date): string {
  const time = formatClockTime(updatedAt);
  return isSameDay(updatedAt, now)
    ? `atualizado às ${time}`
    : `atualizado em ${formatDayMonth(updatedAt)} às ${time}`;
}
