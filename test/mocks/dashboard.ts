import { jsonResponse } from "./http";

/** Complete S1-16 responses for route tests that mount the real manager home. */
export function queueDashboardResponses(
  fetchMock: jest.Mock,
  customerCount = 1,
) {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      week: { start: "2026-11-23", end: "2026-11-29" },
      previousWeek: { start: "2026-11-16", end: "2026-11-22" },
      totalCents: 18450000,
      previousTotalCents: 16113537,
      bySeller: [],
      byState: [],
    }),
  );
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      asOf: "2026-11-30",
      customers: Array.from({ length: customerCount }, (_, index) => ({
        customerCode: "C" + (index + 1),
        companyName: "Company One",
        seller: "Patricia",
        state: "PE",
        overdueCents: 10000,
        maxDaysOverdue: 5,
        receivables: [],
      })),
    }),
  );
}

export const storedFigures = {
  version: 2,
  week: { start: "2026-11-23", end: "2026-11-29" },
  weeklyRevenueCents: 18450000,
  previousWeeklyRevenueCents: 16113537,
  lateCustomers: { count: 12, overdueCents: 10000 },
  fetchedAt: "2026-11-30T17:32:00.000Z",
  sessionActiveAt: "2026-11-30T17:32:00.000Z",
};
