import { jsonResponse } from "./http";

const churnRiskCustomer = {
  customerCode: "C-001",
  companyName: "Comercial Exemplo Trinta e Um",
  seller: "Helena",
  segment: "varejo",
  band: "high",
  mainReason: "comprou menos",
  lastPurchaseOn: null,
  revenue12mCents: 10000,
  contactedAt: null,
};

function churnRiskBody(customers: unknown[] = [churnRiskCustomer]) {
  return {
    asOf: "2026-12-07",
    source: "days_rule",
    scoredOn: "2026-12-07",
    counts: { high: 9, medium: 14 },
    customers,
  };
}

/** Complete endpoint-specific responses for route tests that mount manager home. */
export function queueDashboardResponses(
  fetchMock: jest.Mock,
  customerCount = 1,
) {
  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.endsWith("/api/v1/sales-dashboard/weekly-revenue")) {
      return jsonResponse({
        week: { start: "2026-11-23", end: "2026-11-29" },
        previousWeek: { start: "2026-11-16", end: "2026-11-22" },
        totalCents: 18450000,
        previousTotalCents: 16113537,
        bySeller: [],
        byState: [],
      });
    }
    if (url.endsWith("/api/v1/sales-dashboard/overdue-customers")) {
      return jsonResponse({
        asOf: "2026-11-30",
        customers: Array.from({ length: customerCount }, (_, index) => ({
          customerCode: "C" + (index + 1),
          companyName: "Company One",
          seller: "Helena",
          state: "PE",
          overdueCents: 10000,
          maxDaysOverdue: 5,
          receivables: [],
        })),
      });
    }
    if (url.endsWith("/api/v1/churn-risk")) {
      return jsonResponse(churnRiskBody());
    }
    if (url.endsWith("/api/v1/contracts")) {
      return jsonResponse({ asOf: "2026-11-30", contracts: [] });
    }
    if (url.endsWith("/api/v1/notices")) {
      return jsonResponse({ asOf: "2026-11-30", notices: [] });
    }
    return jsonResponse({}, { status: 404 });
  });
}

/** Supplies the home shortcut's first read before endpoint-based defaults run. */
export function queueNoticeResponseOnce(fetchMock: jest.Mock) {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({ asOf: "2026-11-30", notices: [] }),
  );
}

export function queueChurnRiskResponse(
  fetchMock: jest.Mock,
  customers: unknown[] = [churnRiskCustomer],
) {
  fetchMock.mockResolvedValueOnce(jsonResponse(churnRiskBody(customers)));
}

export const storedFigures = {
  version: 3,
  week: { start: "2026-11-23", end: "2026-11-29" },
  weeklyRevenueCents: 18450000,
  previousWeeklyRevenueCents: 16113537,
  lateCustomers: { count: 12, overdueCents: 10000 },
  risk: {
    high: 9,
    medium: 14,
    scoredOn: "2026-12-07",
    source: "days_rule",
  },
  fetchedAt: "2026-11-30T17:32:00.000Z",
  sessionActiveAt: "2026-11-30T17:32:00.000Z",
};
