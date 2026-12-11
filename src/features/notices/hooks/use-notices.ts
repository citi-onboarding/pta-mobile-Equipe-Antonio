import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { HttpError } from "@/services/http";
import { useIsOnline } from "@/shared/hooks/use-is-online";

import { getNotices } from "../api/get-notices";
import { SharedNoticesContext } from "../shared-reading";
import type { NoticesReading, NoticesSource, NoticesState } from "../types";

/**
 * How long the list may open with the reading the shortcut counted. Older, the
 * list reads again, so the API still checks the session (2 h idle limit, or
 * revoked elsewhere) before notices are shown.
 */
const SHARED_READING_MAX_AGE_MS = 5 * 60 * 1000;

/** A reading dated after the device clock counts as too old: the clock moved back. */
function isFresh(reading: NoticesReading) {
  const age = Date.now() - reading.fetchedAt.getTime();
  return age >= 0 && age < SHARED_READING_MAX_AGE_MS;
}

/**
 * Reads the notices and tracks loading, success, error, and offline states.
 * With `reuseSharedReading`, a reading another reader already shares, younger
 * than 5 minutes, is shown on opening instead of being read again.
 */
export function useNotices({
  source = getNotices,
  active = true,
  reuseSharedReading = false,
}: {
  source?: NoticesSource;
  active?: boolean;
  reuseSharedReading?: boolean;
} = {}): { state: NoticesState; now: Date; retry: () => void } {
  const isOnline = useIsOnline();
  const shared = useContext(SharedNoticesContext);
  const startSharedRead = shared?.startRead;
  const clearShared = shared?.clear;
  const [reused] = useState(() => {
    const reading = reuseSharedReading ? shared?.reading : undefined;
    return reading && isFresh(reading) ? reading : undefined;
  });
  const [state, setState] = useState<NoticesState>(() =>
    reused ? { status: "success", ...reused } : { status: "loading" },
  );
  const skipOpeningRead = useRef(reused !== undefined);
  const [now, setNow] = useState(() => new Date());
  const [readVersion, setReadVersion] = useState(0);
  const inFlight = useRef(false);
  const online = useRef(isOnline);

  useEffect(() => {
    online.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    if (!active) return;

    if (isOnline === false) {
      skipOpeningRead.current = false;
      clearShared?.();
      return;
    }

    if (skipOpeningRead.current && readVersion === 0) return;

    const controller = new AbortController();
    let current = true;
    inFlight.current = true;
    const share = startSharedRead?.();
    source(controller.signal)
      .then((reading) => {
        if (!current) return;
        share?.(reading);
        setState({ status: "success", ...reading });
        setNow(new Date());
      })
      .catch((error: unknown) => {
        if (!current) return;
        if (error instanceof HttpError && error.status === 401) return;
        setState({ status: "error" });
        setNow(new Date());
      })
      .finally(() => {
        if (current) inFlight.current = false;
      });

    return () => {
      current = false;
      inFlight.current = false;
      controller.abort();
    };
  }, [active, clearShared, isOnline, readVersion, source, startSharedRead]);

  useEffect(() => {
    let previous = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      const enteringForeground = previous !== "active" && next === "active";
      previous = next;
      if (!enteringForeground) return;

      setNow(new Date());
      if (active && online.current !== false && !inFlight.current) {
        setReadVersion((version) => version + 1);
      }
    });

    return () => subscription.remove();
  }, [active]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setReadVersion((version) => version + 1);
  }, []);

  const visibleState: NoticesState = !active
    ? { status: "loading" }
    : isOnline === false
      ? { status: "offline" }
      : state;

  return { state: visibleState, now, retry };
}
