import { jsonResponse, mockFetch } from "@test/mocks/http";

import { env } from "@/config/env";
import { bindHttpSession } from "@/services/http";
import { formatCalendarDate } from "@/shared/utils";

import { selectAtRisk } from "../select-at-risk";
import * as sources from "../source";

const fetchMock = mockFetch();
const sampleChurnRiskSource = sources.sampleChurnRiskSource;

describe("sampleChurnRiskSource", () => {
  it("marks the reading as sample data", async () => {
    const reading = await sampleChurnRiskSource();

    expect(reading.isSample).toBe(true);
  });

  it("passes every sample record through the record check", async () => {
    const reading = await sampleChurnRiskSource();

    expect(reading.rejected).toBe(0);
    expect(reading.records).toHaveLength(15);
  });

  it("starts with Comercial Exemplo Alfa S.A., in Caetano Rocha's portfolio, at high risk", async () => {
    const { records } = await sampleChurnRiskSource();

    expect(records[0]).toMatchObject({
      customer: { name: "Comercial Exemplo Alfa S.A.", isActive: true },
      seller: { name: "Caetano Rocha" },
      band: "high",
      reason: "há 68 dias sem comprar; costumava a cada 8",
    });
  });

  it("lists fourteen customers, eight at high and six at medium risk", async () => {
    const { records } = await sampleChurnRiskSource();

    const selection = selectAtRisk(records);

    expect(selection.records).toHaveLength(14);
    expect(selection.counts).toEqual({ high: 8, medium: 6 });
  });

  it("includes a low-risk customer, which the list leaves out", async () => {
    const { records } = await sampleChurnRiskSource();

    expect(records.some((record) => record.band === "low")).toBe(true);
  });

  it("uses fictional names and stable sample identifiers", async () => {
    const { records } = await sampleChurnRiskSource();
    const customerIds = records.map((record) => record.customer.id);

    expect(records).not.toHaveLength(0);
    for (const record of records) {
      expect(record.customer.name.trim()).not.toBe("");
      expect(record.customer.id).toMatch(/^sample-customer-/);
      expect(record.seller.id).toMatch(/^sample-seller-/);
    }
    expect(new Set(customerIds).size).toBe(customerIds.length);
  });

  it("spreads the listed customers over five sellers, billing R$ 1.405.511,83", async () => {
    const { records } = await sampleChurnRiskSource();
    const { records: listed } = selectAtRisk(records);

    expect(new Set(listed.map((record) => record.seller.name))).toEqual(
      new Set([
        "Helena Duarte",
        "Teresa Campos",
        "Vicente Lago",
        "Bianca Moura",
        "Caetano Rocha",
      ]),
    );
    expect(
      listed.reduce((sum, record) => sum + (record.revenue12mCents ?? 0), 0),
    ).toBe(140551183);
  });

  it("gives every record a plain-language reason and a calculation date", async () => {
    const { records } = await sampleChurnRiskSource();

    expect(records).not.toHaveLength(0);
    for (const record of records) {
      expect(record.reason.trim()).not.toBe("");
      expect(() => formatCalendarDate(record.calculatedOn)).not.toThrow();
    }
  });

  it("returns the same records in the same order on every read", async () => {
    const first = await sampleChurnRiskSource();
    const second = await sampleChurnRiskSource();

    expect(first.records).not.toHaveLength(0);
    expect(second.records).toEqual(first.records);
  });

  it("reads the samples without the network", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));

    const reading = await sampleChurnRiskSource();

    expect(reading.records).not.toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("churnRiskSource", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("uses the portal source when the API is configured", async () => {
    jest.replaceProperty(env, "hasConfiguredApi", true);
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        asOf: "2026-12-07",
        source: "model",
        scoredOn: "2026-12-07",
        counts: { high: 1, medium: 0 },
        customers: [
          {
            customerCode: "C-001",
            companyName: "Comercial Exemplo Trinta e Um",
            seller: "Helena",
            segment: "varejo",
            band: "high",
            mainReason: "comprou menos",
            lastPurchaseOn: "2026-11-20",
            revenue12mCents: 100_000,
            contactedAt: null,
          },
        ],
      }),
    );
    const unbind = bindHttpSession("manager-session", jest.fn());

    try {
      const source = sources.churnRiskSource;
      expect(source).toBeDefined();
      if (!source) return;

      const reading = await source();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://distrilux.example.test/api/v1/churn-risk",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer manager-session",
          }),
        }),
      );
      expect(reading).toMatchObject({
        isSample: false,
        rejected: 0,
        summary: {
          source: "model",
          scoredOn: "2026-12-07",
          counts: { high: 1, medium: 0 },
        },
        records: [
          {
            customer: {
              id: "C-001",
              name: "Comercial Exemplo Trinta e Um",
              isActive: true,
            },
            seller: { id: "Helena", name: "Helena" },
            band: "high",
            reason: "comprou menos",
            calculatedOn: "2026-12-07",
          },
        ],
      });
    } finally {
      unbind();
    }
  });

  it("keeps sample source when the API is not configured", async () => {
    jest.replaceProperty(env, "hasConfiguredApi", false);

    const source = sources.churnRiskSource;
    expect(source).toBeDefined();
    if (!source) return;

    const reading = await source();

    expect(reading.isSample).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
