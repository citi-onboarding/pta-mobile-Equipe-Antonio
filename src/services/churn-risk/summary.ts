import { z } from "zod";

export const churnRiskSummarySchema = z.object({
  source: z.enum(["model", "days_rule"]),
  scoredOn: z.iso.date(),
  counts: z.object({
    high: z.number().int().nonnegative(),
    medium: z.number().int().nonnegative(),
  }),
});

export type ChurnRiskSummary = z.infer<typeof churnRiskSummarySchema>;
