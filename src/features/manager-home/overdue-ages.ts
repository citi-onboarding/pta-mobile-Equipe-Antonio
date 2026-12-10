import type { ManagerBreakdowns } from "./types";

/** The design's ranges, by the days each title is overdue. */
const RANGES = [
  { label: "até 30 dias", upTo: 30 },
  { label: "31 a 60 dias", upTo: 60 },
  { label: "61 a 90 dias", upTo: 90 },
  { label: "mais de 90 dias", upTo: Infinity },
];

export type OverdueAge = { label: string; cents: number };

export function overdueAges(
  customers: ManagerBreakdowns["overdueDetails"],
): OverdueAge[] {
  const ages = RANGES.map(({ label }) => ({ label, cents: 0 }));
  for (const { receivables } of customers) {
    for (const { daysOverdue, amountCents } of receivables) {
      const index = RANGES.findIndex(({ upTo }) => daysOverdue <= upTo);
      ages[index]!.cents += amountCents;
    }
  }
  return ages;
}
