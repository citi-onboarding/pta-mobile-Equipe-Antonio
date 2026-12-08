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
    { seller: "Patricia", totalCents: 18450000, previousTotalCents: 16113537 },
  ],
  byState: [
    { state: "PE", totalCents: 18450000, previousTotalCents: 16113537 },
  ],
};
const customer = (customerCode: string, overdueCents: number) => ({
  customerCode,
  companyName: `Company ${customerCode}`,
  seller: "Patricia",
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
  it("reads both portal routes with the bound token and combines only validated values", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue));

    await expect(getManagerNumbers()).resolves.toEqual({
      week: weekly.week,
      weeklyRevenueCents: 18450000,
      previousWeeklyRevenueCents: 16113537,
      lateCustomers: { count: 2, overdueCents: 35050 },
      updatedAt: new Date("2026-11-30T14:00:00.000Z"),
      bySeller: weekly.bySeller,
      byState: weekly.byState,
      overdueDetails: overdue.customers,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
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
  });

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
