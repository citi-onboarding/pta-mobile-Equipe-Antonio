import { bindHttpSession } from "@/services/http";
import { lastFigures } from "@/services/storage/last-figures";
import { storedFigures } from "@test/mocks/dashboard";
import { manualAsync } from "@test/mocks/manual-async";
import { mockSecureStore } from "@test/mocks/secure-store";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, renderHook, waitFor } from "@test/render";

import { useManagerNumbers } from "../hooks/use-manager-numbers";

const fetchMock = mockFetch();
const { figures } = mockSecureStore();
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
const onUnauthorized = jest.fn();
let unbind: (() => void) | undefined;
beforeEach(() => {
  unbind = bindHttpSession("manager-token", onUnauthorized);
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

describe("retained dashboard readings", () => {
  it.each([401, 403, 500, 200])(
    "does not read or expose stored figures after HTTP status %i or an invalid body (T05)",
    async (status) => {
      figures.value = JSON.stringify(storedFigures);
      fetchMock.mockResolvedValueOnce(jsonResponse(weekly(1000000)));
      fetchMock.mockResolvedValueOnce(jsonResponse({}, { status }));

      const { result } = await renderHook(() => useManagerNumbers());

      await waitFor(() =>
        expect(result.current).toMatchObject({
          numbers: null,
          storedFigures: null,
        }),
      );
      expect(figures.read).not.toHaveBeenCalled();
      expect(figures.write).not.toHaveBeenCalled();
      if (status === 401) {
        await waitFor(() => expect(onUnauthorized).toHaveBeenCalledTimes(1));
        expect(result.current).toMatchObject({
          numbers: null,
          storedFigures: null,
        });
        expect(figures.read).not.toHaveBeenCalled();
      } else {
        expect(result.current.error).toBe("load");
      }
    },
  );

  it("loads stored data into a separate field after a transport failure (T04)", async () => {
    figures.value = JSON.stringify(storedFigures);
    fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue(1)));

    const { result } = await renderHook(() => useManagerNumbers());

    await waitFor(() =>
      expect(result.current).toMatchObject({
        numbers: null,
        storedFigures,
        loading: false,
        error: "load",
      }),
    );
  });

  it.each(["network failure", "one failed response"])(
    "keeps the in-memory pair and leaves the stored reading unchanged after %s (T07)",
    async (failure) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(weekly(1000000)));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdue(1)));
      const { result } = await renderHook(() => useManagerNumbers());
      await waitFor(() => expect(figures.write).toHaveBeenCalledTimes(1));
      const previous = result.current.numbers;
      expect(previous?.weeklyRevenueCents).toBe(1000000);
      const older = JSON.stringify(storedFigures);
      figures.value = older;

      fetchMock.mockResolvedValueOnce(jsonResponse(weekly(2000000)));
      if (failure === "network failure") {
        fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
      } else {
        fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
      }
      await act(async () => result.current.refresh());

      expect(result.current.error).toBe("refresh");
      expect(result.current.numbers).toEqual(previous);
      expect(result.current).toMatchObject({ storedFigures: null });
      expect(figures.read).not.toHaveBeenCalled();
      expect(figures.write).toHaveBeenCalledTimes(1);
      expect(figures.value).toBe(older);
    },
  );

  it("shows fresh figures when storage rejects a save (T08)", async () => {
    figures.write.mockRejectedValueOnce(new Error("Unable to store figures"));
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(18450000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(overdue(12)));

    const { result } = await renderHook(() => useManagerNumbers());

    await waitFor(() => expect(figures.write).toHaveBeenCalledTimes(1));
    expect(result.current.error).toBeNull();
    expect(result.current.numbers).toMatchObject({
      weeklyRevenueCents: 18450000,
      lateCustomers: { count: 12, overdueCents: 120000 },
    });
    expect(figures.value).toBeNull();
  });

  it.each([false, true])(
    "drops a request that crosses erase and reopen when it started closed: %s (T14)",
    async (startedClosed) => {
      if (startedClosed) await lastFigures.clear();
      const response = manualAsync<ReturnType<typeof jsonResponse>>();
      fetchMock.mockImplementationOnce(response.fn);
      fetchMock.mockImplementationOnce(response.fn);
      const { result } = await renderHook(() => useManagerNumbers());
      await waitFor(() => expect(response.fn).toHaveBeenCalledTimes(2));

      if (!startedClosed) await lastFigures.clear();
      lastFigures.reopen();
      await act(async () => {
        response.call(0).resolve(jsonResponse(weekly(1000000)));
        response.call(1).resolve(jsonResponse(overdue(1)));
      });

      expect(result.current.numbers?.weeklyRevenueCents).toBe(1000000);
      expect(figures.write).not.toHaveBeenCalled();
      expect(await lastFigures.read()).toBeNull();

      fetchMock.mockResolvedValueOnce(jsonResponse(weekly(2000000)));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdue(2)));
      await act(async () => result.current.refresh());
      await waitFor(() => expect(figures.write).toHaveBeenCalledTimes(1));
      expect(await lastFigures.read()).toMatchObject({
        weeklyRevenueCents: 2000000,
      });
    },
  );

  it("stores the time taken before the request as the session activity time (C1)", async () => {
    jest.useFakeTimers();
    try {
      const startedAt = new Date(2026, 10, 30, 14, 32, 0);
      const answeredAt = new Date(2026, 10, 30, 14, 32, 10);
      jest.setSystemTime(startedAt);
      const response = manualAsync<ReturnType<typeof jsonResponse>>();
      fetchMock.mockImplementationOnce(response.fn);
      fetchMock.mockImplementationOnce(response.fn);
      await renderHook(() => useManagerNumbers());
      await waitFor(() => expect(response.fn).toHaveBeenCalledTimes(2));

      jest.setSystemTime(answeredAt);
      await act(async () => {
        response.call(0).resolve(jsonResponse(weekly(1000000)));
        response.call(1).resolve(jsonResponse(overdue(1)));
      });

      await waitFor(() => expect(figures.value).not.toBeNull());
      expect(JSON.parse(figures.value as string)).toMatchObject({
        version: 2,
        sessionActiveAt: startedAt.toISOString(),
        fetchedAt: answeredAt.toISOString(),
      });
    } finally {
      jest.useRealTimers();
    }
  });

  it("still shows a 5-hour-old reading on a validated dashboard transport failure (C1)", async () => {
    jest.useFakeTimers();
    try {
      jest.setSystemTime(
        new Date(storedFigures.sessionActiveAt).getTime() + 5 * 60 * 60 * 1000,
      );
      figures.value = JSON.stringify(storedFigures);
      fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
      fetchMock.mockResolvedValueOnce(jsonResponse(overdue(1)));

      const { result } = await renderHook(() => useManagerNumbers());

      await waitFor(() =>
        expect(result.current).toMatchObject({
          numbers: null,
          storedFigures,
          error: "load",
        }),
      );
      expect(figures.value).toBe(JSON.stringify(storedFigures));
    } finally {
      jest.useRealTimers();
    }
  });
});
