import { useCallback, useEffect, useRef, useState } from "react";

import { selectAtRisk } from "../select-at-risk";
import { sampleChurnRiskSource } from "../source";
import type { ChurnRiskSource, ChurnRiskState } from "../types";

/**
 * Reads the churn-risk records and tracks the read: loading, success (the
 * selected records, their counts and the sample flag) or error, plus a retry
 * (design D5). Only the most recent read may change the state, so a slow read
 * never overwrites a newer one.
 */
export function useChurnRisk(source: ChurnRiskSource = sampleChurnRiskSource): {
  state: ChurnRiskState;
  retry: () => void;
} {
  const [state, setState] = useState<ChurnRiskState>({ status: "loading" });
  const latestRead = useRef(0);

  // Starts a read; the state only changes when it settles. The initial state
  // is already "loading", so the first read needs no synchronous update.
  const startRead = useCallback(() => {
    const id = ++latestRead.current;
    const isLatest = () => id === latestRead.current;
    source().then(
      (reading) => {
        if (!isLatest()) return;
        setState({
          status: "success",
          ...selectAtRisk(reading.records),
          isSample: reading.isSample,
        });
      },
      () => {
        if (!isLatest()) return;
        setState({ status: "error" });
      },
    );
  }, [source]);

  useEffect(() => {
    startRead();
  }, [startRead]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    startRead();
  }, [startRead]);

  return { state, retry };
}
