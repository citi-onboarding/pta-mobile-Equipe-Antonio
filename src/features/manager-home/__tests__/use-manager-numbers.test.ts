import { bindHttpSession } from "@/services/http";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, renderHook, waitFor } from "@test/render";

import { useManagerNumbers } from "../hooks/use-manager-numbers";

const fetchMock = mockFetch();
const weekly = (totalCents: number) => ({
  week: { start: "2026-11-23", end: "2026-11-29" },
  previousWeek: { start: "2026-11-16", end: "2026-11-22" },
  totalCents,
  previousTotalCents: 1000000,
  bySeller: [],
  byState: [],
});
const overdue = (count: number) => ({
  asOf: "2026-11-30",
  customers: Array.from({ length: count }, (_, index) => ({
    customerCode: `C${index}`,
    companyName: `Company ${index}`,
    seller: "Patricia",
    state: "PE",
    overdueCents: 10000,
    maxDaysOverdue: 5,
    receivables: [],
  })),
});
let unbind: (() => void) | undefined;
beforeEach(() => {
  unbind = bindHttpSession("manager-token", jest.fn());
});
afterEach(() => unbind?.());

describe("useManagerNumbers", () => {
  it("loads both real readings on mount", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(18450000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue(12)));
    const { result } = await renderHook(() => useManagerNumbers());

    await waitFor(() => {
      expect(result.current.numbers).toMatchObject({
        weeklyRevenueCents: 18450000,
        lateCustomers: { count: 12, overdueCents: 120000 },
      });
    });
    expect(result.current.loading).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps the complete prior pair and time when refresh fails, then retries", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(1000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue(1)));
    const { result } = await renderHook(() => useManagerNumbers());
    await waitFor(() =>
      expect(result.current.numbers?.lateCustomers.count).toBe(1),
    );
    const previousTime = result.current.numbers?.updatedAt;

    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(2000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
    await act(async () => result.current.refresh());
    await waitFor(() => expect(result.current.error).toBe("refresh"));
    expect(result.current.numbers).toMatchObject({
      weeklyRevenueCents: 1000000,
      lateCustomers: { count: 1 },
    });
    expect(result.current.numbers?.updatedAt).toBe(previousTime);

    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(3000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue(2)));
    await act(async () => result.current.retry());
    await waitFor(() =>
      expect(result.current.numbers?.lateCustomers.count).toBe(2),
    );
    expect(result.current.numbers?.weeklyRevenueCents).toBe(3000000);
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("shows an initial error without any real value", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(1000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
    const { result } = await renderHook(() => useManagerNumbers());
    await waitFor(() => expect(result.current.error).toBe("load"));
    expect(result.current.numbers).toBeNull();
  });

  it("ignores an older request that completes after a newer refresh", async () => {
    let finishOldRevenue!: (value: ReturnType<typeof jsonResponse>) => void;
    let finishOldOverdue!: (value: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishOldRevenue = resolve;
        }),
    );
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishOldOverdue = resolve;
        }),
    );
    const { result } = await renderHook(() => useManagerNumbers());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(3000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue(2)));
    await act(async () => result.current.refresh());
    await waitFor(() =>
      expect(result.current.numbers?.weeklyRevenueCents).toBe(3000000),
    );
    await act(async () => {
      finishOldRevenue(jsonResponse(weekly(1000000)));
      finishOldOverdue(jsonResponse(overdue(1)));
    });
    expect(result.current.numbers?.weeklyRevenueCents).toBe(3000000);
  });
});
