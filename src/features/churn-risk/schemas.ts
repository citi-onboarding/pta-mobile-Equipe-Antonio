import { z } from "zod";

import type { ChurnRiskRecord } from "./types";

/** Text with at least one visible character, kept exactly as it was sent. */
const nonBlank = z.string().regex(/\S/);

/**
 * One churn-risk record as the list may show it (RN-20). The band must be one
 * of the three the model gives, written exactly so: a band the list does not
 * know is never guessed. The date is a calendar day that exists, the format
 * `formatCalendarDate` prints. Fields the record does not define are dropped.
 */
const churnRiskRecordSchema: z.ZodType<ChurnRiskRecord> = z.object({
  customer: z.object({
    id: nonBlank,
    name: nonBlank,
    isActive: z.boolean(),
  }),
  seller: z.object({ id: nonBlank, name: nonBlank }),
  band: z.enum(["high", "medium", "low"]),
  reason: nonBlank,
  calculatedOn: z.iso.date(),
  revenue12mCents: z.number().int().nonnegative().optional(),
});

/**
 * Checks each record on its own: the valid ones keep their order, and the
 * others are only counted, so one bad record never hides the rest. Every
 * source builds its reading with this. An answer that is not a list at all
 * throws, and the read fails.
 */
export function parseChurnRiskRecords(input: unknown): {
  records: ChurnRiskRecord[];
  rejected: number;
} {
  const records: ChurnRiskRecord[] = [];
  let rejected = 0;
  for (const item of z.array(z.unknown()).parse(input)) {
    const result = churnRiskRecordSchema.safeParse(item);
    if (result.success) records.push(result.data);
    else rejected += 1;
  }
  return { records, rejected };
}
