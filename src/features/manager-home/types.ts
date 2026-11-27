/** A Monday-to-Sunday week as calendar dates, "YYYY-MM-DD" (design D8). */
export type Week = { start: string; end: string };

/**
 * The manager's weekly overview, in the shape the portal API is expected to
 * return it in sprint 3. Money is in integer cents (RN-13).
 */
export type ManagerOverview = {
  /** The last closed week, Monday to Sunday in Recife time (design D8). */
  week: Week;
  /**
   * Revenue of the last closed week, Monday to Sunday: receivables issued in
   * the period (RN-17). A week closes when its Sunday ends (design D8).
   */
  weeklyRevenueCents: number;
  /** Revenue of the week before the last closed week, by the same rule. */
  previousWeeklyRevenueCents: number;
  /** Customers with at least one overdue receivable today, and the overdue total. */
  lateCustomers: { count: number; overdueCents: number };
  /** Active customers at high and at medium churn risk today (RN-18, RN-20). */
  riskCustomers: { high: number; medium: number };
  /** When these numbers were obtained. */
  updatedAt: Date;
  /** True while the numbers are fixed sample data, not served by the API. */
  isSample: boolean;
};
