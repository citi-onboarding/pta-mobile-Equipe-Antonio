import type {
  AtRiskSelection,
  ChurnRiskRecord,
  ListedBand,
  ListedRecord,
} from "./types";

/**
 * One record per customer: the most recent `calculatedOn` ("YYYY-MM-DD"
 * compares correctly as text), the first one on a tie. A `Map` keeps each
 * customer where it first appeared, even when a later record replaces it.
 */
function latestPerCustomer(records: ChurnRiskRecord[]): ChurnRiskRecord[] {
  const latest = new Map<string, ChurnRiskRecord>();
  for (const record of records) {
    const kept = latest.get(record.customer.id);
    if (!kept || record.calculatedOn > kept.calculatedOn) {
      latest.set(record.customer.id, record);
    }
  }
  return [...latest.values()];
}

/**
 * Chooses which records the manager sees and counts them (design D3): the
 * most recent record of each customer, kept only when the customer is active
 * and at high or medium risk, high before medium in the source order.
 */
export function selectAtRisk(records: ChurnRiskRecord[]): AtRiskSelection {
  const active = latestPerCustomer(records).filter(
    (record) => record.customer.isActive,
  );
  // Taking only the high and medium bands is what leaves low risk out.
  const inBand =
    (band: ListedBand) =>
    (record: ChurnRiskRecord): record is ListedRecord =>
      record.band === band;
  const high = active.filter(inBand("high"));
  const medium = active.filter(inBand("medium"));

  return {
    records: [...high, ...medium],
    counts: { high: high.length, medium: medium.length },
  };
}
