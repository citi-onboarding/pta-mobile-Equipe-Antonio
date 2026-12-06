/** A Monday-to-Sunday week as calendar dates, "YYYY-MM-DD" (design D8). */
export type Week = { start: string; end: string };

/**
 * The manager's weekly overview built from the portal API readings. Money is
 * in integer cents (RN-13); only churn risk remains illustrative.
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
  /** Historical presentational fixture support; the live adapter always sets false. */
  isSample: boolean;
};
