import type { ManagerOverview } from "./types";

/**
 * The last closed week on `today`, Monday to Sunday, as local calendar days.
 * A week closes when its Sunday ends, so on a Sunday the week ending that
 * day is still open; on every day the last closed week is the one before
 * the current week (design D8).
 */
function lastClosedWeek(today: Date): { weekStart: Date; weekEnd: Date } {
  const daysSinceMonday = (today.getDay() + 6) % 7;
  const year = today.getFullYear();
  const month = today.getMonth();
  const currentMonday = today.getDate() - daysSinceMonday;
  return {
    weekStart: new Date(year, month, currentMonday - 7),
    weekEnd: new Date(year, month, currentMonday - 1),
  };
}

/**
 * Fixed sample numbers shown until the portal API serves the real ones in
 * sprint 3. The weekly revenue (R$ 48.250,00, +12%) is the DocuData task's
 * example; the rest matches the specification's examples. In sprint 3 this
 * module gives way to a service that calls the API, with the same shape.
 *
 * `updatedAt` is the moment the numbers were read, `now` by default; the
 * week shown is the last one closed at that moment.
 */
export function getSampleOverview(now: Date = new Date()): ManagerOverview {
  return {
    weeklyRevenueCents: 4825000,
    previousWeeklyRevenueCents: 4308036,
    ...lastClosedWeek(now),
    lateCustomers: { count: 6, overdueCents: 1850050 },
    riskCustomers: { high: 3, medium: 2 },
    updatedAt: now,
    isSample: true,
  };
}
