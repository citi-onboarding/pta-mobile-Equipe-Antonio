import { sampleChurnRiskSource } from "../source";
import type { ChurnRiskSource, ChurnRiskState } from "../types";

export function useChurnRisk(
  _source: ChurnRiskSource = sampleChurnRiskSource,
): { state: ChurnRiskState; retry: () => void } {
  return { state: { status: "loading" }, retry: () => {} };
}
