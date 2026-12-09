import { z } from "zod";

const nonBlank = z.string().regex(/\S/);

const noticeSchema = z.object({
  kind: z.enum([
    "contract_notice",
    "contract_notice_overdue",
    "order_waiting_finance",
  ]),
  title: nonBlank,
  detail: nonBlank,
  referenceDate: z.iso.date(),
});

const noticesEnvelopeSchema = z.object({
  asOf: z.iso.date(),
  notices: z.array(z.unknown()),
});

/** Validates the envelope and independently filters unsupported notice records. */
export function parseNotices(input: unknown) {
  const envelope = noticesEnvelopeSchema.parse(input);
  const notices: z.infer<typeof noticeSchema>[] = [];
  let rejected = 0;

  for (const item of envelope.notices) {
    const result = noticeSchema.safeParse(item);
    if (result.success) notices.push(result.data);
    else rejected += 1;
  }

  return { asOf: envelope.asOf, notices, rejected };
}
