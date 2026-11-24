/**
 * The manager's weekly overview, in the shape the portal API is expected to
 * return it in sprint 3. Money is in integer cents (RN-13).
 */
export type ManagerOverview = {
  /** Revenue of the current week: receivables issued in the period (RN-17). */
  weeklyRevenueCents: number;
  /** Revenue of the previous week, by the same rule. */
  previousWeeklyRevenueCents: number;
  /** Customers with at least one overdue receivable, and the overdue total. */
  lateCustomers: { count: number; overdueCents: number };
  /** Active customers at high and at medium churn risk (RN-18, RN-20). */
  riskCustomers: { high: number; medium: number };
  /** When these numbers were obtained. */
  updatedAt: Date;
  /** True while the numbers are fixed sample data, not served by the API. */
  isSample: boolean;
};
