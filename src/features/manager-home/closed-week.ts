import type { Week } from "./types";

/**
 * DistriLux's business clock is Recife: UTC−3 all year, since Brazil has had
 * no daylight saving time since 2019. A fixed offset keeps the week the same
 * whatever the phone's time zone, and avoids `Intl`, whose output depends on
 * the engine (design D2). If Recife ever changes its offset, move to `Intl`
 * with the "America/Recife" zone.
 */
const RECIFE_OFFSET_MS = -3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The UTC calendar date of a timestamp, as "YYYY-MM-DD". */
const isoDate = (timestamp: number) =>
  new Date(timestamp).toISOString().slice(0, 10);

/**
 * The last closed week at `now` (design D8): Monday 00:00 to Sunday 23:59 in
 * Recife, the week before the one in progress. Shifting the instant by the
 * offset and reading only UTC fields gives Recife's calendar day.
 */
export function lastClosedWeek(now: Date): Week {
  const recife = new Date(now.getTime() + RECIFE_OFFSET_MS);
  const daysSinceMonday = (recife.getUTCDay() + 6) % 7;
  const thisMonday = Date.UTC(
    recife.getUTCFullYear(),
    recife.getUTCMonth(),
    recife.getUTCDate() - daysSinceMonday,
  );

  return {
    start: isoDate(thisMonday - 7 * DAY_MS),
    end: isoDate(thisMonday - DAY_MS),
  };
}

/** The week that ended `weeksBack` weeks before `week` ends, Monday to Sunday. */
export function weekBack(week: Week, weeksBack: number): Week {
  const shift = weeksBack * 7 * DAY_MS;
  const day = (isoDate: string) =>
    isoDate &&
    new Date(Date.parse(`${isoDate}T00:00:00Z`) - shift)
      .toISOString()
      .slice(0, 10);
  return { start: day(week.start), end: day(week.end) };
}

/**
 * "2026-11-16" → "16/11", read from the text. `new Date("2026-11-16")` is
 * midnight UTC, which is still the 15th in Recife.
 */
export function formatIsoDayMonth(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}
