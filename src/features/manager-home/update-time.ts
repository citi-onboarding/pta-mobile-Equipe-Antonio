import { formatClockTime, formatDayMonth } from "@/shared/utils";

export function describeFetchedTime(fetchedAt: Date): string {
  const time = formatClockTime(fetchedAt).replace(":", "h");
  return `números de ${formatDayMonth(fetchedAt)} às ${time}`;
}
