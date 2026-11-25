import type { AtRiskSelection, ChurnRiskRecord } from "./types";

/**
 * Chooses which records the manager sees and counts them (design D3).
 *
 * 1. One record per customer: the most recent `calculatedOn` ("YYYY-MM-DD"
 *    compares correctly as text), the first one on a tie, placed where the
 *    customer first appears.
 * 2. Eligibility on that record alone: active customers at high or medium
 *    risk.
 * 3. High before medium, keeping the source order inside each band.
 */
export function selectAtRisk(records: ChurnRiskRecord[]): AtRiskSelection {
  const latestByCustomer = new Map<string, ChurnRiskRecord>();
  for (const record of records) {
    const kept = latestByCustomer.get(record.customer.id);
    if (!kept || record.calculatedOn > kept.calculatedOn) {
      latestByCustomer.set(record.customer.id, record);
    }
  }

  const eligible = [...latestByCustomer.values()].filter(
    (record) => record.customer.isActive && record.band !== "low",
  );
  const high = eligible.filter((record) => record.band === "high");
  const medium = eligible.filter((record) => record.band === "medium");

  return {
    records: [...high, ...medium],
    counts: { high: high.length, medium: medium.length },
  };
}
