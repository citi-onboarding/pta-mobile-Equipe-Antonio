import { lastClosedWeek } from "./closed-week";
import type { ManagerOverview } from "./types";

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
    week: lastClosedWeek(now),
    lateCustomers: { count: 6, overdueCents: 1850050 },
    riskCustomers: { high: 3, medium: 2 },
    updatedAt: now,
    isSample: true,
  };
}
