import { mockFetch } from "@test/mocks/http";

import { formatCalendarDate } from "@/shared/utils";

import { selectAtRisk } from "../select-at-risk";
import { sampleChurnRiskSource } from "../source";

const fetchMock = mockFetch();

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

  it("starts with Comercial Sobral S.A., in Rodrigo Albuquerque's portfolio, at high risk", async () => {
    const { records } = await sampleChurnRiskSource();

    expect(records[0]).toMatchObject({
      customer: { name: "Comercial Sobral S.A.", isActive: true },
      seller: { name: "Rodrigo Albuquerque" },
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
        "Patrícia Lins",
        "Carla Menezes",
        "Marcos Viana",
        "Juliana Freitas",
        "Rodrigo Albuquerque",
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
