import { env } from "@/config/env";
import { bindHttpSession } from "@/services/http";
import { jsonResponse, mockFetch } from "@test/mocks/http";

import { getManagerNumbers } from "../api/get-manager-numbers";

const fetchMock = mockFetch();
const weekly = {
  week: { start: "2026-11-23", end: "2026-11-29" },
  previousWeek: { start: "2026-11-16", end: "2026-11-22" },
  totalCents: 18450000,
  previousTotalCents: 16113537,
  bySeller: [
    { seller: "Helena", totalCents: 18450000, previousTotalCents: 16113537 },
  ],
  byState: [
    { state: "PE", totalCents: 18450000, previousTotalCents: 16113537 },
  ],
};
const customer = (customerCode: string, overdueCents: number) => ({
  customerCode,
  companyName: `Company ${customerCode}`,
  seller: "Helena",
  state: "PE",
  overdueCents,
  maxDaysOverdue: 5,
  receivables: [
    {
      number: 100,
      amountCents: overdueCents,
      dueOn: "2026-11-25",
      daysOverdue: 5,
    },
  ],
});
const overdue = {
  asOf: "2026-11-30",
  customers: [customer("C1", 10000), customer("C2", 25050)],
};
const churnRisk = {
  asOf: "2026-12-07",
  source: "days_rule",
  scoredOn: "2026-12-07",
  counts: { high: 9, medium: 14 },
  customers: [],
};
const contracts = {
  asOf: "2026-11-30",
  contracts: [
    {
      number: "CT-1",
      customer: { code: "C9", companyName: "Company C9" },
      endsOn: "2027-01-31",
      noticeDeadline: "2026-12-01",
      situation: "notify_by",
      hasAmendment: false,
    },
  ],
};

let unbind: (() => void) | undefined;
beforeEach(() => {
  jest.useFakeTimers({ now: new Date("2026-11-30T14:00:00.000Z") });
  unbind = bindHttpSession("manager-token", jest.fn());
});
afterEach(() => {
  unbind?.();
  jest.useRealTimers();
});

describe("manager numbers API", () => {
  it("reads the portal routes with the bound token and combines validated values", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
    fetchMock.mockResolvedValueOnce(jsonResponse(churnRisk));
    fetchMock.mockResolvedValueOnce(jsonResponse(contracts));

    await expect(getManagerNumbers()).resolves.toEqual({
      week: weekly.week,
      weeklyRevenueCents: 18450000,
      previousWeeklyRevenueCents: 16113537,
      lateCustomers: { count: 2, overdueCents: 35050 },
      riskCustomers: {
        high: 9,
        medium: 14,
        scoredOn: "2026-12-07",
        source: "days_rule",
      },
      updatedAt: new Date("2026-11-30T14:00:00.000Z"),
      bySeller: weekly.bySeller,
      byState: weekly.byState,
      overdueDetails: overdue.customers,
      contracts: contracts.contracts,
    });
    expect(fetchMock).toHaveBeenCalledTimes(4);
    for (const path of ["weekly-revenue", "overdue-customers"]) {
      expect(fetchMock).toHaveBeenCalledWith(
        `${env.apiBaseUrl}/api/v1/sales-dashboard/${path}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer manager-token",
          }),
        }),
      );
    }
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `${env.apiBaseUrl}/api/v1/churn-risk`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer manager-token",
        }),
      }),
    );
  });

  it("reads the contracts with the session for the weekly agenda", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
    fetchMock.mockResolvedValueOnce(jsonResponse(churnRisk));
    fetchMock.mockResolvedValueOnce(jsonResponse(contracts));

    await expect(getManagerNumbers()).resolves.toMatchObject({
      contracts: contracts.contracts,
    });
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `${env.apiBaseUrl}/api/v1/contracts`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer manager-token",
        }),
      }),
    );
  });

  it.each([
    ["a 503", () => jsonResponse({}, { status: 503 })],
    [
      "an unknown situation",
      () =>
        jsonResponse({
          ...contracts,
          contracts: [{ ...contracts.contracts[0], situation: "late" }],
        }),
    ],
    [
      "a missing customer code",
      () =>
        jsonResponse({
          ...contracts,
          contracts: [
            { ...contracts.contracts[0], customer: { companyName: "X" } },
          ],
        }),
    ],
  ])(
    "keeps the figures and marks the contracts unread on %s",
    async (_name, response) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
      fetchMock.mockResolvedValueOnce(jsonResponse(churnRisk));
      fetchMock.mockResolvedValueOnce(response());

      await expect(getManagerNumbers()).resolves.toMatchObject({
        weeklyRevenueCents: 18450000,
        lateCustomers: { count: 2, overdueCents: 35050 },
        contracts: null,
      });
    },
  );

  it("reads the risk summary with the session and validates its aggregate fields", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
    fetchMock.mockResolvedValueOnce(jsonResponse(churnRisk));

    await expect(getManagerNumbers()).resolves.toMatchObject({
      riskCustomers: {
        high: 9,
        medium: 14,
        scoredOn: "2026-12-07",
        source: "days_rule",
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `${env.apiBaseUrl}/api/v1/churn-risk`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer manager-token",
        }),
      }),
    );
  });

  it.each([404, 503])(
    "keeps revenue and overdue figures when the risk request returns %i",
    async (status) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
      fetchMock.mockResolvedValueOnce(jsonResponse({}, { status }));

      await expect(getManagerNumbers()).resolves.toMatchObject({
        weeklyRevenueCents: 18450000,
        lateCustomers: { count: 2, overdueCents: 35050 },
        riskCustomers: null,
      });
    },
  );

  it("keeps revenue and overdue figures when the risk request fails on the network", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));

    await expect(getManagerNumbers()).resolves.toMatchObject({
      weeklyRevenueCents: 18450000,
      lateCustomers: { count: 2, overdueCents: 35050 },
      riskCustomers: null,
    });
  });

  it.each([
    ["missing counts", { ...churnRisk, counts: undefined }],
    ["negative counts", { ...churnRisk, counts: { high: -1, medium: 0 } }],
    ["unknown source", { ...churnRisk, source: "heuristic" }],
    ["invalid date", { ...churnRisk, scoredOn: "2026-02-30" }],
  ])(
    "keeps revenue and overdue figures when risk has %s",
    async (_name, riskBody) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
      fetchMock.mockResolvedValueOnce(jsonResponse(riskBody));

      await expect(getManagerNumbers()).resolves.toMatchObject({
        weeklyRevenueCents: 18450000,
        lateCustomers: { count: 2, overdueCents: 35050 },
        riskCustomers: null,
      });
    },
  );

  it("accepts an empty overdue list as zero", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...overdue, customers: [] }),
    );
    await expect(getManagerNumbers()).resolves.toMatchObject({
      lateCustomers: { count: 0, overdueCents: 0 },
    });
  });

  it("accepts a negative receivable from the ERP without changing the count", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...overdue,
        customers: [customer("C1", 10000), customer("C2", -5000)],
      }),
    );
    await expect(getManagerNumbers()).resolves.toMatchObject({
      lateCustomers: { count: 2, overdueCents: 5000 },
    });
  });

  it.each([
    ["fractional cents", { ...weekly, totalCents: 1.5 }, overdue],
    [
      "bad date",
      { ...weekly, week: { start: "2026-11-31", end: "2026-11-29" } },
      overdue,
    ],
    [
      "duplicate customer",
      weekly,
      { ...overdue, customers: [customer("C1", 100), customer("C1", 200)] },
    ],
    [
      "malformed nested amount",
      weekly,
      {
        ...overdue,
        customers: [
          customer("C1", 100),
          {
            ...customer("C2", 200),
            receivables: [
              { ...customer("C2", 200).receivables[0], amountCents: "200" },
            ],
          },
        ],
      },
    ],
    [
      "week not starting on Monday",
      {
        ...weekly,
        week: { start: "2026-11-24", end: "2026-11-30" },
        previousWeek: { start: "2026-11-17", end: "2026-11-23" },
      },
      overdue,
    ],
    ["missing body", null, overdue],
  ])(
    "rejects %s instead of showing plausible numbers",
    async (_name, revenueBody, overdueBody) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(revenueBody));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdueBody));
      await expect(getManagerNumbers()).rejects.toThrow();
    },
  );

  it("rejects a partial success", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
    await expect(getManagerNumbers()).rejects.toThrow();
  });

  it("accepts a valid week other than the phone's and keeps the server's period", async () => {
    // The phone believes it is 10/12, so it would expect 30/11 to 06/12. The
    // server decides which week is closed (RN-17).
    jest.setSystemTime(new Date("2026-12-10T14:00:00.000Z"));
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue));
    await expect(getManagerNumbers()).resolves.toMatchObject({
      week: { start: "2026-11-23", end: "2026-11-29" },
      weeklyRevenueCents: 18450000,
    });
  });
});
