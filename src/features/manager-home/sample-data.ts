import type { ManagerOverview } from "./types";

/**
 * Fixed sample numbers shown until the portal API serves the real ones in
 * sprint 3. The weekly revenue (R$ 48.250,00, +12%) is the DocuData task's
 * example; the rest matches the specification's examples. In sprint 3 this
 * module gives way to a service that calls the API, with the same shape.
 */
export function getSampleOverview(): ManagerOverview {
  return {
    weeklyRevenueCents: 4825000,
    previousWeeklyRevenueCents: 4308036,
    lateCustomers: { count: 6, overdueCents: 1850050 },
    riskCustomers: { high: 3, medium: 2 },
  };
}
