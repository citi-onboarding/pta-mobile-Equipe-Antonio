import { z } from "zod";

const civilDate = z.iso.date();
const cents = z.number().int().refine(Number.isSafeInteger);
const nonnegativeCents = cents.nonnegative();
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
        overdueCents: nonnegativeCents,
        maxDaysOverdue: z.number().int().nonnegative(),
        receivables: z.array(
          z.object({
            number: z.number().int(),
            amountCents: nonnegativeCents,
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
