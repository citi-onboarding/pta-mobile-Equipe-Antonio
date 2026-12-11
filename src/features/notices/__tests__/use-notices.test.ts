import * as hookModule from "../hooks/use-notices";

import { trackAppState } from "@test/mocks/app-state";
import { manualAsync } from "@test/mocks/manual-async";
import { setConnection } from "@test/mocks/connection";
import { act, renderHook } from "@test/render";
import { HttpError } from "@/services/http";

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type Reading = {
  notices: [];
  rejected: number;
  isSample: boolean;
  fetchedAt: Date;
};

type UseNotices = (options?: {
  source?: (signal?: AbortSignal) => Promise<Reading>;
  active?: boolean;
}) => { state: { status: string }; now: Date; retry: () => void };

const useNotices = (hookModule as unknown as { useNotices?: UseNotices })
  .useNotices;

describe("useNotices connectivity", () => {
  it("does not read and reports offline when opened without a connection", async () => {
    expect(useNotices).toEqual(expect.any(Function));
    setConnection(false);
    const { fn: source } = manualAsync<Reading>();

    const { result } = await renderHook(() => useNotices!({ source }));

    expect(result.current.state).toEqual({ status: "offline" });
    expect(source).not.toHaveBeenCalled();
  });

  it("starts a read while the connection state is unknown", async () => {
    expect(useNotices).toEqual(expect.any(Function));
    setConnection(null);
    const { fn: source } = manualAsync<Reading>();

    const { result } = await renderHook(() => useNotices!({ source }));

    expect(source).toHaveBeenCalledTimes(1);
    expect(result.current.state).toEqual({ status: "loading" });
  });

  it("refreshes on foreground return and keeps the previous reading until it settles", async () => {
    expect(useNotices).toEqual(expect.any(Function));
    const appState = trackAppState();
    const { fn: source, call } = manualAsync<Reading>();

    const { result } = await renderHook(() => useNotices!({ source }));
    const firstReading: Reading = {
      notices: [],
      rejected: 0,
      isSample: false,
      fetchedAt: new Date(2026, 11, 8, 9, 10),
    };
    await act(async () => call(0).resolve(firstReading));

    expect(result.current.state).toEqual({
      status: "success",
      ...firstReading,
    });

    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    expect(source).toHaveBeenCalledTimes(2);
    expect(result.current.state).toEqual({
      status: "success",
      ...firstReading,
    });
  });

  it("updates the reading time when a foreground refresh succeeds", async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 8, 9, 10) });
    const appState = trackAppState();
    const { fn: source, call } = manualAsync<Reading>();
    const { result } = await renderHook(() => useNotices!({ source }));
    const firstReading: Reading = {
      notices: [],
      rejected: 0,
      isSample: false,
      fetchedAt: new Date(2026, 11, 8, 9, 10),
    };

    await act(async () => call(0).resolve(firstReading));
    jest.setSystemTime(new Date(2026, 11, 8, 9, 15));
    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    expect(source).toHaveBeenCalledTimes(2);
    expect(result.current.state).toEqual({
      status: "success",
      ...firstReading,
    });

    const refreshedReading = {
      ...firstReading,
      fetchedAt: new Date(2026, 11, 8, 9, 15),
    };
    await act(async () => call(1).resolve(refreshedReading));

    expect(result.current.state).toEqual({
      status: "success",
      ...refreshedReading,
    });
    expect(result.current.now).toEqual(new Date(2026, 11, 8, 9, 15));
  });

  it("shows an error when a foreground refresh fails", async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 8, 9, 10) });
    const appState = trackAppState();
    const { fn: source, call } = manualAsync<Reading>();
    const { result } = await renderHook(() => useNotices!({ source }));
    const firstReading: Reading = {
      notices: [],
      rejected: 0,
      isSample: false,
      fetchedAt: new Date(2026, 11, 8, 9, 10),
    };

    await act(async () => call(0).resolve(firstReading));
    jest.setSystemTime(new Date(2026, 11, 8, 9, 15));
    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    expect(result.current.state).toEqual({
      status: "success",
      ...firstReading,
    });
    await act(async () => call(1).reject(new Error("Refresh failed")));

    expect(result.current.state).toEqual({ status: "error" });
    expect(result.current.now).toEqual(new Date(2026, 11, 8, 9, 15));
  });

  it("does not turn an unauthorized response into a notices error", async () => {
    expect(useNotices).toEqual(expect.any(Function));
    setConnection(true);
    const source = jest
      .fn<Promise<Reading>, [signal?: AbortSignal]>()
      .mockRejectedValue(new HttpError(401, "Unauthorized"));

    const { result } = await renderHook(() => useNotices!({ source }));
    await act(async () => {});

    expect(result.current.state).not.toEqual({ status: "error" });
  });

  it("aborts and ignores a result that arrives after connectivity drops", async () => {
    setConnection(true);
    const { call } = manualAsync<Reading>();
    const signals: AbortSignal[] = [];
    let callIndex = 0;
    const source = jest.fn((signal?: AbortSignal) => {
      if (signal) signals.push(signal);
      return call(callIndex++).promise;
    });
    const { result, rerender } = await renderHook(() =>
      useNotices!({ source }),
    );

    await act(async () => {
      setConnection(false);
      await rerender(undefined);
    });
    expect(result.current.state).toEqual({ status: "offline" });
    expect(signals[0]?.aborted).toBe(true);

    await act(async () =>
      call(0).resolve({
        notices: [],
        rejected: 0,
        isSample: false,
        fetchedAt: new Date(2026, 11, 8, 9, 10),
      }),
    );
    expect(result.current.state).toEqual({ status: "offline" });
  });

  it("reads again after connectivity returns", async () => {
    setConnection(false);
    const { fn: source } = manualAsync<Reading>();
    const { result, rerender } = await renderHook(() =>
      useNotices!({ source }),
    );
    expect(source).not.toHaveBeenCalled();

    await act(async () => {
      setConnection(true);
      await rerender(undefined);
    });

    expect(source).toHaveBeenCalledTimes(1);
    expect(result.current.state).toEqual({ status: "loading" });
  });

  it("does not start a second foreground read while one is pending", async () => {
    setConnection(true);
    const appState = trackAppState();
    const { fn: source } = manualAsync<Reading>();
    await renderHook(() => useNotices!({ source }));

    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    expect(source).toHaveBeenCalledTimes(1);
  });
});

describe("useNotices lifecycle", () => {
  const reading = (fetchedAt: Date): Reading => ({
    notices: [],
    rejected: 0,
    isSample: false,
    fetchedAt,
  });

  function trackedSource() {
    const { fn, call } = manualAsync<Reading>();
    const signals: (AbortSignal | undefined)[] = [];
    const source = jest.fn((signal?: AbortSignal) => {
      signals.push(signal);
      return fn();
    });
    return { source, call, signals };
  }

  it("does not read while inactive and reads once it becomes active", async () => {
    const { source } = trackedSource();
    const { result, rerender } = await renderHook(
      ({ active }: { active: boolean }) => useNotices!({ source, active }),
      { initialProps: { active: false } },
    );

    expect(source).not.toHaveBeenCalled();
    expect(result.current.state).toEqual({ status: "loading" });

    await rerender({ active: true });

    expect(source).toHaveBeenCalledTimes(1);
  });

  it("aborts the pending read when it unmounts", async () => {
    const { source, signals } = trackedSource();
    const { unmount } = await renderHook(() => useNotices!({ source }));

    await unmount();

    expect(signals[0]?.aborted).toBe(true);
  });

  it("does not read on a foreground return while offline", async () => {
    const appState = trackAppState();
    const { source } = trackedSource();
    setConnection(false);
    await renderHook(() => useNotices!({ source }));

    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    expect(source).not.toHaveBeenCalled();
  });

  it("shows loading and reads again on retry", async () => {
    const { source, call } = trackedSource();
    const { result } = await renderHook(() => useNotices!({ source }));
    await act(async () => call(0).reject(new Error("HTTP 500")));
    expect(result.current.state).toEqual({ status: "error" });

    await act(async () => result.current.retry());

    expect(result.current.state).toEqual({ status: "loading" });
    expect(source).toHaveBeenCalledTimes(2);
  });

  it("moves to the new day after midnight and keeps the time of the previous reading", async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 8, 23, 50) });
    const appState = trackAppState();
    const { source, call } = trackedSource();
    const { result } = await renderHook(() => useNotices!({ source }));
    const before = reading(new Date(2026, 11, 8, 23, 50));
    await act(async () => call(0).resolve(before));

    jest.setSystemTime(new Date(2026, 11, 9, 0, 10));
    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    expect(result.current.now).toEqual(new Date(2026, 11, 9, 0, 10));
    expect(result.current.state).toEqual({ status: "success", ...before });
  });
});
