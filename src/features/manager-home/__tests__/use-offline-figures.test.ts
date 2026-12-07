import { AppState, type AppStateStatus } from "react-native";

import { storedFigures } from "@test/mocks/dashboard";
import { mockSecureStore } from "@test/mocks/secure-store";
import { act, renderHook } from "@test/render";

import { useOfflineFigures } from "../hooks/use-offline-figures";

const { figures, session } = mockSecureStore();
const activeAt = new Date(storedFigures.sessionActiveAt).getTime();
const minutes = (count: number) => count * 60 * 1000;

function trackAppState() {
  const listeners = new Set<(state: AppStateStatus) => void>();
  const remove = jest.fn();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    listeners.add(listener);
    return {
      remove: () => {
        remove();
        listeners.delete(listener);
      },
    };
  });
  return {
    remove,
    listeners,
    emit(state: AppStateStatus) {
      for (const listener of listeners) listener(state);
    },
  };
}

beforeEach(() => {
  jest.useFakeTimers();
  session.value = "saved-manager-token";
  figures.value = JSON.stringify(storedFigures);
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("useOfflineFigures session limit", () => {
  it("hides and erases the figures when the 2-hour limit passes on screen (C1)", async () => {
    jest.setSystemTime(activeAt + minutes(90));
    const { result } = await renderHook(() => useOfflineFigures());
    await act(async () => {});
    expect(result.current).toEqual(storedFigures);

    await act(async () => jest.advanceTimersByTimeAsync(minutes(30) - 1));
    expect(result.current).toEqual(storedFigures);

    await act(async () => jest.advanceTimersByTimeAsync(1));
    expect(result.current).toBeNull();
    expect(figures.value).toBeNull();
    expect(session.value).toBe("saved-manager-token");
  });

  it("reads again on foreground entry and drops figures past the limit (C1)", async () => {
    const appState = trackAppState();
    jest.setSystemTime(activeAt + minutes(60));
    const { result } = await renderHook(() => useOfflineFigures());
    await act(async () => {});
    expect(result.current).toEqual(storedFigures);

    await act(async () => appState.emit("background"));
    // Timers do not run while the app is suspended; only the clock moves.
    jest.setSystemTime(activeAt + minutes(60 + 180));
    await act(async () => appState.emit("active"));

    expect(result.current).toBeNull();
    expect(figures.value).toBeNull();
    expect(session.value).toBe("saved-manager-token");
  });

  it("keeps valid figures after a foreground entry within the limit (C1)", async () => {
    const appState = trackAppState();
    jest.setSystemTime(activeAt + minutes(10));
    const { result } = await renderHook(() => useOfflineFigures());
    await act(async () => {});

    await act(async () => appState.emit("background"));
    jest.setSystemTime(activeAt + minutes(20));
    await act(async () => appState.emit("active"));

    expect(result.current).toEqual(storedFigures);
    expect(figures.value).toBe(JSON.stringify(storedFigures));
  });

  it("clears its timer and AppState subscription on unmount (C1)", async () => {
    const appState = trackAppState();
    jest.setSystemTime(activeAt + minutes(10));
    const { result, unmount } = await renderHook(() => useOfflineFigures());
    await act(async () => {});
    expect(result.current).toEqual(storedFigures);
    expect(appState.listeners.size).toBe(1);

    const reads = figures.read.mock.calls.length;

    await unmount();
    await act(async () => jest.advanceTimersByTimeAsync(minutes(180)));

    expect(appState.remove).toHaveBeenCalledTimes(1);
    expect(appState.listeners.size).toBe(0);
    // A timer left behind would read past the limit and erase the record.
    expect(figures.read).toHaveBeenCalledTimes(reads);
    expect(figures.value).toBe(JSON.stringify(storedFigures));
  });
});
