import { env } from "@/config/env";

import { getChurnRisk } from "./api/get-churn-risk";
import { SAMPLE_CHURN_RISK_RECORDS } from "./sample-data";
import { parseChurnRiskRecords } from "./schemas";
import type { ChurnRiskSource } from "./types";

/**
 * The local source: the fixed sample records, marked as sample data and
 * checked like any other records. It never touches the network, so it works
 * offline. The portal source is selected separately when the API is
 * configured.
 */
export const sampleChurnRiskSource: ChurnRiskSource = async () => ({
  ...parseChurnRiskRecords(SAMPLE_CHURN_RISK_RECORDS),
  isSample: true,
});

/** Selects the source for each read; a real API failure never falls back. */
export const churnRiskSource: ChurnRiskSource = (signal) =>
  env.hasConfiguredApi ? getChurnRisk(signal) : sampleChurnRiskSource();
