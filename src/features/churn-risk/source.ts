import type { ChurnRiskSource } from "./types";

export const sampleChurnRiskSource: ChurnRiskSource = async () => ({
  records: [],
  isSample: false,
});
