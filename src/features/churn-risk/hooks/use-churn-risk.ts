import { useCallback, useEffect, useRef, useState } from "react";

import { env } from "@/config/env";
import { HttpError } from "@/services/http";
import { useIsOnline } from "@/shared/hooks/use-is-online";
import { formatCalendarDate } from "@/shared/utils";

import { selectAtRisk } from "../select-at-risk";
import { churnRiskSource } from "../source";
import type { ChurnRiskSource, ChurnRiskState } from "../types";

/**
 * Reads the churn-risk records and tracks loading, success, error, and offline
 * states, plus a retry (design D5). Only the most recent read may change the
 * state, so a slow or cancelled read never overwrites a newer one.
 */
export function useChurnRisk(source: ChurnRiskSource = churnRiskSource): {
  state: ChurnRiskState;
  retry: () => void;
} {
  const isOnline = useIsOnline();
  const isOffline = env.hasConfiguredApi && isOnline === false;
  const [state, setState] = useState<ChurnRiskState>(() =>
    isOffline ? { status: "offline" } : { status: "loading" },
  );
  const latestRead = useRef(0);
  const activeController = useRef<AbortController | null>(null);
  const cancelActiveRead = useCallback(() => {
    latestRead.current += 1;
    activeController.current?.abort();
    activeController.current = null;
  }, []);

  // Starts a read; only its latest result can update state.
  const startRead = useCallback(() => {
    const id = ++latestRead.current;
    const isLatest = () => id === latestRead.current;
    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    source(controller.signal)
      .then((reading) => {
        const selection = selectAtRisk(reading.records);
        // A date the rows cannot print fails the read here, not the screen
        // while it renders.
        for (const record of selection.records) {
          formatCalendarDate(record.calculatedOn);
        }
        if (!isLatest()) return;
        const summary = reading.summary;
        setState({
          status: "success",
          ...selection,
          counts: summary?.counts ?? selection.counts,
          rejected: reading.rejected,
          isSample: reading.isSample,
          ...(summary ? { summary } : {}),
        });
      })
      .catch((error: unknown) => {
        if (error instanceof HttpError && error.status === 401) return;
        if (!isLatest()) return;
        setState({ status: "error" });
      });
  }, [source]);

  useEffect(() => {
    if (isOffline) {
      cancelActiveRead();
      return;
    }

    startRead();
    return cancelActiveRead;
  }, [cancelActiveRead, isOffline, startRead]);

  const retry = useCallback(() => {
    if (isOffline) return;
    setState({ status: "loading" });
    startRead();
  }, [isOffline, startRead]);

  // Going offline discards the shown list or error, so reconnecting starts
  // from loading instead of restoring it (adjusting state during render).
  if (isOffline && state.status !== "offline") {
    setState({ status: "offline" });
  }

  const visibleState = isOffline
    ? { status: "offline" as const }
    : state.status === "offline"
      ? { status: "loading" as const }
      : state;

  return { state: visibleState, retry };
}
