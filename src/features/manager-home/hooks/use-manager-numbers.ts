import { useCallback, useEffect, useRef, useState } from "react";

import { HttpError } from "@/services/http";
import {
  lastFigures,
  type StoredFigures,
} from "@/services/storage/last-figures";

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

  const load = useCallback(async (initial = false) => {
    const requestId = ++sequence.current;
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

  return {
    ...state,
    retry: () => load(),
    refresh: () => load(),
  };
}
