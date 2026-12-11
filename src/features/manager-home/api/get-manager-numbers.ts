import { httpClient } from "@/services/http";
import { churnRiskSummarySchema } from "@/services/churn-risk/summary";

import {
  contractListSchema,
  overdueCustomersSchema,
  weeklyRevenueSchema,
} from "./schemas";
import type {
  ManagerContract,
  ManagerRiskCustomers,
  ManagerBreakdowns,
} from "../types";

export type ManagerNumbers = ManagerBreakdowns & {
  week: { start: string; end: string };
  weeklyRevenueCents: number;
  previousWeeklyRevenueCents: number;
  lateCustomers: { count: number; overdueCents: number };
  riskCustomers: ManagerRiskCustomers | null;
  updatedAt: Date;
};

async function getRiskCustomers(
  signal?: AbortSignal,
): Promise<ManagerRiskCustomers | null> {
  try {
    const body = await httpClient.get<unknown>("/api/v1/churn-risk", {
      signal,
    });
    const summary = churnRiskSummarySchema.parse(body);
    return {
      high: summary.counts.high,
      medium: summary.counts.medium,
      scoredOn: summary.scoredOn,
      source: summary.source,
    };
  } catch {
    return null;
  }
}

/**
 * The contracts for the weekly agenda. A failure leaves only the agenda
 * without them (`null`), as on the web portal, where the agenda alone fails.
 */
async function getContracts(
  signal?: AbortSignal,
): Promise<ManagerContract[] | null> {
  try {
    const body = await httpClient.get<unknown>("/api/v1/contracts", {
      signal,
    });
    return contractListSchema.parse(body).contracts;
  } catch {
    return null;
  }
}

export async function getManagerNumbers(
  signal?: AbortSignal,
): Promise<ManagerNumbers> {
  const [weeklyBody, overdueBody, riskCustomers, contracts] = await Promise.all(
    [
      httpClient.get<unknown>("/api/v1/sales-dashboard/weekly-revenue", {
        signal,
      }),
      httpClient.get<unknown>("/api/v1/sales-dashboard/overdue-customers", {
        signal,
      }),
      getRiskCustomers(signal),
      getContracts(signal),
    ],
  );
  const weekly = weeklyRevenueSchema.parse(weeklyBody);
  const overdue = overdueCustomersSchema.parse(overdueBody);
  // The server decides which week is closed (RN-17). The schema checks only
  // that it is a Monday-to-Sunday week right after the previous one; the
  // phone's clock may be wrong, or a day ahead around Sunday midnight.
  const updatedAt = new Date();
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
    riskCustomers,
    updatedAt,
    bySeller: weekly.bySeller,
    byState: weekly.byState,
    bySellerAndState: weekly.bySellerAndState,
    overdueDetails: overdue.customers,
    contracts,
  };
}
