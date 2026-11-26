/**
 * The manager's weekly overview, in the shape the portal API is expected to
 * return it in sprint 3. Money is in integer cents (RN-13).
 */
export type ManagerOverview = {
  /**
   * Revenue of the last closed week, Monday to Sunday: receivables issued in
   * the period (RN-17). A week closes when its Sunday ends (design D8).
   */
  weeklyRevenueCents: number;
  /** Revenue of the week before the last closed week, by the same rule. */
  previousWeeklyRevenueCents: number;
  /** Monday of the last closed week, as a local calendar day. */
  weekStart: Date;
  /** Sunday of the last closed week, as a local calendar day. */
  weekEnd: Date;
  /** Customers with at least one overdue receivable today, and the overdue total. */
  lateCustomers: { count: number; overdueCents: number };
  /** Active customers at high and at medium churn risk today (RN-18, RN-20). */
  riskCustomers: { high: number; medium: number };
  /** When these numbers were obtained. */
  updatedAt: Date;
  /** True while the numbers are fixed sample data, not served by the API. */
  isSample: boolean;
};
