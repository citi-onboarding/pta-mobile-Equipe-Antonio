import { jsonResponse } from "./http";

/** Complete S1-16 responses for route tests that mount the real manager home. */
export function queueDashboardResponses(fetchMock: jest.Mock) {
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
      customers: [
        {
          customerCode: "C1",
          companyName: "Company One",
          seller: "Patricia",
          state: "PE",
          overdueCents: 10000,
          maxDaysOverdue: 5,
          receivables: [],
        },
      ],
    }),
  );
}
