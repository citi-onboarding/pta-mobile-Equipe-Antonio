import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { HttpError } from "@/services/http";
import { useIsOnline } from "@/shared/hooks/use-is-online";

import { getNotices } from "../api/get-notices";
import type { NoticesSource, NoticesState } from "../types";

export function useNotices({
  source = getNotices,
  active = true,
}: {
  source?: NoticesSource;
  active?: boolean;
} = {}): { state: NoticesState; now: Date; retry: () => void } {
  const isOnline = useIsOnline();
  const [state, setState] = useState<NoticesState>({ status: "loading" });
  const [now, setNow] = useState(() => new Date());
  const [readVersion, setReadVersion] = useState(0);
  const inFlight = useRef(false);
  const online = useRef(isOnline);

  useEffect(() => {
    online.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    if (!active) return;

    if (isOnline === false) return;

    const controller = new AbortController();
    let current = true;
    inFlight.current = true;
    source(controller.signal)
      .then((reading) => {
        if (!current) return;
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
  }, [active, isOnline, readVersion, source]);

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
