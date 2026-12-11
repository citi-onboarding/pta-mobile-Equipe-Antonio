import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { HttpError } from "@/services/http";
import {
  lastFigures,
  type StoredFigures,
} from "@/services/storage/last-figures";
import { useIsOnline } from "@/shared/hooks";

import {
  getManagerNumbers,
  type ManagerNumbers,
} from "../api/get-manager-numbers";

type NumberState = {
  numbers: ManagerNumbers | null;
  storedFigures: StoredFigures | null;
  loading: boolean;
  refreshing: boolean;
  error: "load" | "refresh" | null;
};

export function useManagerNumbers() {
  const [state, setState] = useState<NumberState>({
    numbers: null,
    storedFigures: null,
    loading: true,
    refreshing: false,
    error: null,
  });
  const sequence = useRef(0);
  const hasLoaded = useRef(false);
  const activeController = useRef<AbortController | null>(null);
  // The reading still in flight, if any: a return to the app never starts a
  // second one (design D5 of manager-home-return-refresh).
  const inFlight = useRef<number | null>(null);
  const isOnline = useIsOnline();
  const online = useRef(isOnline);
  // State, not `new Date()` during render: the React Compiler would keep the
  // old update time on screen (design D3).
  const [now, setNow] = useState(() => new Date());

  const load = useCallback(async (initial = false) => {
    const requestId = ++sequence.current;
    inFlight.current = requestId;
    const ticket = lastFigures.ticket();
    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    const isCurrent = () =>
      sequence.current === requestId && !controller.signal.aborted;
    if (!initial) {
      setState((previous) => ({
        ...previous,
        loading: previous.numbers === null,
        refreshing: previous.numbers !== null,
        error: null,
      }));
    }

    try {
      // Taken before the request: the API renews the session when it receives
      // the request, which can be up to the timeout before the answer.
      const sessionActiveAt = new Date().toISOString();
      const numbers = await getManagerNumbers(controller.signal);
      if (!isCurrent()) return;
      hasLoaded.current = true;
      setState({
        numbers,
        storedFigures: null,
        loading: false,
        refreshing: false,
        error: null,
      });
      void lastFigures
        .save(
          {
            ...numbers,
            risk: numbers.riskCustomers,
            fetchedAt: numbers.updatedAt.toISOString(),
            sessionActiveAt,
          },
          ticket,
        )
        .catch(() => {});
    } catch (error) {
      if (!isCurrent()) return;
      // SessionProvider already invalidated the active session and redirects.
      if (error instanceof HttpError && error.status === 401) return;
      // The token was validated in this session, so the offline-screen age
      // limit does not apply here.
      const storedFigures =
        !hasLoaded.current && error instanceof HttpError && error.isNetworkError
          ? await lastFigures.read()
          : null;
      if (!isCurrent()) return;
      setState((previous) => ({
        ...previous,
        loading: false,
        refreshing: false,
        error: previous.numbers ? "refresh" : "load",
        // A failed retry cannot replace a saved reading already on screen.
        storedFigures: storedFigures ?? previous.storedFigures,
      }));
    } finally {
      if (inFlight.current === requestId) {
        inFlight.current = null;
        setNow(new Date());
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void load(true);
    });
    const requestSequence = sequence;
    const requestController = activeController;
    return () => {
      cancelled = true;
      ++requestSequence.current;
      requestController.current?.abort();
    };
  }, [load]);

  useEffect(() => {
    online.current = isOnline;
  }, [isOnline]);

  // Back in the foreground the clock moves, so the update time names
  // the day when the numbers are not from today (US-002), and the numbers are
  // read again when the phone reports a connection. The rule for a return is
  // the one SessionProvider and useOfflineFigures use.
  useEffect(() => {
    let previous = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      const enteringForeground = previous !== "active" && next === "active";
      previous = next;
      if (!enteringForeground) return;
      setNow(new Date());
      if (online.current === true && inFlight.current === null) void load();
    });
    return () => subscription.remove();
  }, [load]);

  return {
    ...state,
    now,
    retry: () => load(),
    refresh: () => load(),
  };
}
