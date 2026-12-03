import { httpClient } from "@/services/http";

import { lastClosedWeek } from "../closed-week";
import { overdueCustomersSchema, weeklyRevenueSchema } from "./schemas";

export type ManagerNumbers = {
  week: { start: string; end: string };
  weeklyRevenueCents: number;
  previousWeeklyRevenueCents: number;
  lateCustomers: { count: number; overdueCents: number };
  updatedAt: Date;
};

export async function getManagerNumbers(
  signal?: AbortSignal,
): Promise<ManagerNumbers> {
  const [weeklyBody, overdueBody] = await Promise.all([
    httpClient.get<unknown>("/api/v1/sales-dashboard/weekly-revenue", {
      signal,
    }),
    httpClient.get<unknown>("/api/v1/sales-dashboard/overdue-customers", {
      signal,
    }),
  ]);
  const weekly = weeklyRevenueSchema.parse(weeklyBody);
  const overdue = overdueCustomersSchema.parse(overdueBody);
  const updatedAt = new Date();
  const expectedWeek = lastClosedWeek(updatedAt);
  if (
    weekly.week.start !== expectedWeek.start ||
    weekly.week.end !== expectedWeek.end
  ) {
    throw new Error("Portal returned a week other than the last closed week.");
  }
  const overdueCents = overdue.customers.reduce(
    (total, customer) => total + customer.overdueCents,
    0,
  );
  if (!Number.isSafeInteger(overdueCents)) {
    throw new Error("Overdue total exceeds safe integer precision.");
  }

  return {
    week: weekly.week,
    weeklyRevenueCents: weekly.totalCents,
    previousWeeklyRevenueCents: weekly.previousTotalCents,
    lateCustomers: { count: overdue.customers.length, overdueCents },
    updatedAt,
  };
}
