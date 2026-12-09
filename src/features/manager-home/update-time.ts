import { formatClockTime, formatDayMonth } from "@/shared/utils";

/** Whether two dates fall on the same local calendar day. */
const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Says when the numbers were obtained: "atualizado às 14:32" when that was
 * today, "atualizado em 23/11 às 14:32" otherwise. A bare time would hide
 * that the numbers are from yesterday, and US-002 asks every screen to say
 * when its data was last refreshed.
 */
export function describeUpdateTime(updatedAt: Date, now: Date): string {
  const time = formatClockTime(updatedAt);
  return isSameDay(updatedAt, now)
    ? `atualizado às ${time}`
    : `atualizado em ${formatDayMonth(updatedAt)} às ${time}`;
}

export function describeFetchedTime(fetchedAt: Date): string {
  const time = formatClockTime(fetchedAt).replace(":", "h");
  return `números de ${formatDayMonth(fetchedAt)} às ${time}`;
}
