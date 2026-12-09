import { z } from "zod";

import { httpClient } from "@/services/http";
import {
  churnRiskSummarySchema,
  type ChurnRiskSummary,
} from "@/services/churn-risk/summary";

import { parseChurnRiskRecords } from "../schemas";
import type { ChurnRiskReading } from "../types";

const churnRiskEnvelopeSchema = churnRiskSummarySchema.extend({
  customers: z.array(z.unknown()),
});

export async function getChurnRisk(
  signal?: AbortSignal,
): Promise<ChurnRiskReading> {
  const response = await httpClient.get<unknown>("/api/v1/churn-risk", {
    signal,
  });
  const envelope = churnRiskEnvelopeSchema.parse(response);
  const summary: ChurnRiskSummary = {
    source: envelope.source,
    scoredOn: envelope.scoredOn,
    counts: envelope.counts,
  };

  const records = envelope.customers.map((customer): unknown => {
    if (
      typeof customer !== "object" ||
      customer === null ||
      Array.isArray(customer)
    ) {
      return customer;
    }

    const portalCustomer = customer as Record<string, unknown>;
    // The portal endpoint lists active customers only.
    return {
      customer: {
        id: portalCustomer.customerCode,
        name: portalCustomer.companyName,
        isActive: true,
      },
      seller: {
        id: portalCustomer.seller,
        name: portalCustomer.seller,
      },
      band: portalCustomer.band,
      reason: portalCustomer.mainReason,
      calculatedOn: envelope.scoredOn,
    };
  });

  return {
    ...parseChurnRiskRecords(records),
    isSample: false,
    summary,
  };
}
