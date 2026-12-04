import { useCallback, useEffect, useRef, useState } from "react";

import { HttpError } from "@/services/http";

import {
  getManagerNumbers,
  type ManagerNumbers,
} from "../api/get-manager-numbers";

type NumberState = {
  numbers: ManagerNumbers | null;
  loading: boolean;
  refreshing: boolean;
  error: "load" | "refresh" | null;
};

export function useManagerNumbers() {
  const [state, setState] = useState<NumberState>({
    numbers: null,
    loading: true,
    refreshing: false,
    error: null,
  });
  const sequence = useRef(0);
  const activeController = useRef<AbortController | null>(null);

  const load = useCallback(async (initial = false) => {
    const requestId = ++sequence.current;
    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    if (!initial) {
      setState((previous) => ({
        ...previous,
        loading: previous.numbers === null,
        refreshing: previous.numbers !== null,
        error: null,
      }));
    }

    try {
      const numbers = await getManagerNumbers(controller.signal);
      if (sequence.current !== requestId) return;
      setState({ numbers, loading: false, refreshing: false, error: null });
    } catch (error) {
      if (sequence.current !== requestId || controller.signal.aborted) return;
      // SessionProvider already invalidated the active session and redirects.
      if (error instanceof HttpError && error.status === 401) return;
      setState((previous) => ({
        ...previous,
        loading: false,
        refreshing: false,
        error: previous.numbers ? "refresh" : "load",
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
