import { z } from "zod";

const civilDate = z.iso.date();
// Any safe integer, as on the portal and the web: the ERP may send a negative
// receivable, such as a rebate, and that must not take the screen down.
const cents = z.number().int().refine(Number.isSafeInteger);
const week = z.object({ start: civilDate, end: civilDate });

function isBusinessWeek(value: z.infer<typeof week>) {
  const start = new Date(`${value.start}T00:00:00.000Z`);
  const end = new Date(`${value.end}T00:00:00.000Z`);
  return (
    start.getUTCDay() === 1 &&
    end.getTime() - start.getTime() === 6 * 86_400_000
  );
}

export const weeklyRevenueSchema = z
  .object({
    week,
    previousWeek: week,
    totalCents: cents,
    previousTotalCents: cents,
    bySeller: z.array(
      z.object({
        seller: z.string(),
        totalCents: cents,
        previousTotalCents: cents,
      }),
    ),
    byState: z.array(
      z.object({
        state: z.string(),
        totalCents: cents,
        previousTotalCents: cents,
      }),
    ),
    bySellerAndState: z
      .array(
        z.object({
          seller: z.string(),
          state: z.string(),
          totalCents: cents,
          previousTotalCents: cents,
        }),
      )
      .optional(),
  })
  .superRefine((value, context) => {
    const previousEnd = new Date(`${value.previousWeek.end}T00:00:00.000Z`);
    const start = new Date(`${value.week.start}T00:00:00.000Z`);
    if (
      !isBusinessWeek(value.week) ||
      !isBusinessWeek(value.previousWeek) ||
      start.getTime() - previousEnd.getTime() !== 86_400_000
    ) {
      context.addIssue({ code: "custom", message: "Invalid closed week." });
    }
  });

export const overdueCustomersSchema = z
  .object({
    asOf: civilDate,
    customers: z.array(
      z.object({
        customerCode: z.string().min(1),
        companyName: z.string(),
        seller: z.string(),
        state: z.string(),
        overdueCents: cents,
        maxDaysOverdue: z.number().int().nonnegative(),
        receivables: z.array(
          z.object({
            number: z.number().int(),
            amountCents: cents,
            dueOn: civilDate,
            daysOverdue: z.number().int().nonnegative(),
          }),
        ),
      }),
    ),
  })
  .superRefine((value, context) => {
    const codes = new Set<string>();
    for (const customer of value.customers) {
      if (codes.has(customer.customerCode)) {
        context.addIssue({ code: "custom", message: "Duplicate customer." });
      }
      codes.add(customer.customerCode);
    }
  });

/**
 * `GET /api/v1/contracts` (pta-back `contracts.schemas.ts`, `ContractList`),
 * as the web portal validates it. The server computes the notice deadline and
 * the situation (RN-11); the app never recomputes them.
 */
export const contractListSchema = z.object({
  asOf: civilDate,
  contracts: z.array(
    z.object({
      number: z.string(),
      customer: z.object({ code: z.string(), companyName: z.string() }),
      endsOn: civilDate,
      noticeDeadline: civilDate,
      situation: z.enum([
        "on_track",
        "notify_by",
        "notice_overdue",
        "expired",
        "renewed_automatically",
      ]),
      hasAmendment: z.boolean(),
    }),
  ),
});
