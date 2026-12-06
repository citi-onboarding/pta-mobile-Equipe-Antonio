import { useEffect, useState } from "react";
import { AppState } from "react-native";

import {
  lastFigures,
  OFFLINE_FIGURES_MAX_AGE_MS,
  offlineFiguresExpireAt,
  type StoredFigures,
} from "@/services/storage/last-figures";

/**
 * Reads the saved figures for the offline screen, which shows them without
 * validating the token. A reading is shown only while the API session it came
 * from may still be alive: a timer hides it at the limit, and a foreground
 * entry reads it again, because timers do not run while the app is suspended.
 * Only the figures are hidden and erased; the session is left as it is.
 */
export function useOfflineFigures() {
  const [figures, setFigures] = useState<StoredFigures | null>();

  useEffect(() => {
    let active = true;
    let reads = 0;
    let expiry: ReturnType<typeof setTimeout> | undefined;

    function stopTimer() {
      if (expiry !== undefined) clearTimeout(expiry);
      expiry = undefined;
    }

    function load() {
      const current = ++reads;
      void lastFigures
        .read({ now: new Date(), maxAgeMs: OFFLINE_FIGURES_MAX_AGE_MS })
        .then((value) => {
          if (!active || current !== reads) return;
          stopTimer();
          setFigures(value);
          if (value) {
            expiry = setTimeout(
              expire,
              offlineFiguresExpireAt(value) - Date.now(),
            );
          }
        });
    }

    function expire() {
      expiry = undefined;
      setFigures(null);
      // Reading past the limit erases the record.
      load();
    }

    let previous = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      const enteringForeground = previous !== "active" && next === "active";
      previous = next;
      if (enteringForeground) load();
    });

    load();
    return () => {
      active = false;
      stopTimer();
      subscription.remove();
    };
  }, []);

  return figures;
}
