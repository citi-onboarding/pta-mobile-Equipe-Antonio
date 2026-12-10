import type { ChurnRiskSummary } from "@/services/churn-risk/summary";

/** The churn-risk band the model assigns to a customer (RN-18, RN-20). */
export type RiskBand = "high" | "medium" | "low";

/**
 * One customer's churn-risk record, in the shape the model is expected to
 * deliver it in sprint 3 (RN-20). Read-only: the manager never edits it.
 */
export type ChurnRiskRecord = {
  customer: { id: string; name: string; isActive: boolean };
  seller: { id: string; name: string };
  band: RiskBand;
  /** The main reason, in plain language, written for the manager. */
  reason: string;
  /**
   * The calendar day the risk was calculated, as "YYYY-MM-DD". A date, not
   * an instant: it has no time zone to shift (design D2).
   */
  calculatedOn: string;
  /**
   * What the customer billed in the last 12 months, in integer cents (RN-13).
   * Optional: the board weights its blocks by it and sorts by it; a record
   * without it counts as zero.
   */
  revenue12mCents?: number | undefined;
};

/** The bands the list shows; low risk never reaches it. */
export type ListedBand = Exclude<RiskBand, "low">;

/** A record the list shows: always at high or medium risk. */
export type ListedRecord = ChurnRiskRecord & { band: ListedBand };

/** The records to list and how many of them are at high and medium risk. */
export type AtRiskSelection = {
  records: ListedRecord[];
  counts: { high: number; medium: number };
};

/**
 * One read of the records, and whether they are fixed sample data. A source
 * builds it with `parseChurnRiskRecords`: `records` holds only the records
 * that passed the check, and `rejected` counts the others.
 */
export type ChurnRiskReading = {
  records: ChurnRiskRecord[];
  rejected: number;
  isSample: boolean;
  summary?: ChurnRiskSummary;
};

/**
 * Where the records come from: the local samples today, a portal adapter in
 * sprint 3 (design D4).
 */
export type ChurnRiskSource = (
  signal?: AbortSignal,
) => Promise<ChurnRiskReading>;

/** What the list knows about its read of the records (design D5). */
export type ChurnRiskState =
  | { status: "loading" }
  | { status: "offline" }
  | { status: "error" }
  | ({
      status: "success";
      isSample: boolean;
      summary?: ChurnRiskSummary;
      /** How many records the source left out because they failed the check. */
      rejected: number;
    } & AtRiskSelection);
