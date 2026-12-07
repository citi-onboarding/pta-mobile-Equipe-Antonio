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
    expect(reading.records).toHaveLength(6);
  });

  it("starts with Construtora Exemplo, in Patrícia's portfolio, at high risk", async () => {
    const { records } = await sampleChurnRiskSource();

    expect(records[0]).toMatchObject({
      customer: { name: "Construtora Exemplo", isActive: true },
      seller: { name: "Patrícia" },
      band: "high",
      reason: "comprou 60% menos nos últimos 3 meses",
    });
  });

  it("lists five customers, three at high and two at medium risk", async () => {
    const { records } = await sampleChurnRiskSource();

    const selection = selectAtRisk(records);

    expect(selection.records).toHaveLength(5);
    expect(selection.counts).toEqual({ high: 3, medium: 2 });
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
      expect(record.customer.name).toContain("Exemplo");
      expect(record.customer.id).toMatch(/^sample-customer-/);
      expect(record.seller.id).toMatch(/^sample-seller-/);
    }
    expect(new Set(customerIds).size).toBe(customerIds.length);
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
