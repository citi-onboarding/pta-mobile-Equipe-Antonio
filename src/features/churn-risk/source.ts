import { SAMPLE_CHURN_RISK_RECORDS } from "./sample-data";
import { parseChurnRiskRecords } from "./schemas";
import type { ChurnRiskSource } from "./types";

/**
 * The local source: the fixed sample records, marked as sample data and
 * checked like any other records. It never touches the network, so it works
 * offline. In sprint 3 a portal adapter with the same type takes its place
 * (design D4).
 */
export const sampleChurnRiskSource: ChurnRiskSource = async () => ({
  ...parseChurnRiskRecords(SAMPLE_CHURN_RISK_RECORDS),
  isSample: true,
});
