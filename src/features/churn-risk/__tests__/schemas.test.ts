import { parseChurnRiskRecords } from "../schemas";
import { selectAtRisk } from "../select-at-risk";
import type { ChurnRiskRecord } from "../types";

/** A valid record of a fictional customer, built fresh for each case. */
function record(id = "c1"): ChurnRiskRecord {
  return {
    customer: { id, name: `Cliente ${id}`, isActive: true },
    seller: { id: "seller-1", name: "Vendedora" },
    band: "high",
    reason: `motivo de ${id}`,
    calculatedOn: "2026-11-23",
  };
}

/** The valid record with a change; `undefined` removes the field. */
function changed(edit: (value: Record<string, unknown>) => void): unknown {
  const value = structuredClone(record("bad")) as unknown as Record<
    string,
    unknown
  >;
  edit(value);
  return value;
}

const customer = (value: Record<string, unknown>) =>
  value.customer as Record<string, unknown>;
const seller = (value: Record<string, unknown>) =>
  value.seller as Record<string, unknown>;

describe("parseChurnRiskRecords", () => {
  it("keeps every valid record, in order, and rejects none", () => {
    const valid = [record("a"), record("b")];

    expect(parseChurnRiskRecords(valid)).toEqual({
      records: valid,
      rejected: 0,
    });
  });

  it.each<[string, unknown]>([
    ["a missing seller", changed((v) => delete v.seller)],
    ["a blank seller name", changed((v) => (seller(v).name = "  "))],
    ["a blank seller identifier", changed((v) => (seller(v).id = ""))],
    ["a missing customer identifier", changed((v) => delete customer(v).id)],
    ["a blank customer identifier", changed((v) => (customer(v).id = " "))],
    ["a blank customer name", changed((v) => (customer(v).name = ""))],
    [
      "an active flag that is not true or false",
      changed((v) => (customer(v).isActive = "yes")),
    ],
    ["an unknown band", changed((v) => (v.band = "critical"))],
    ["an upper-case band", changed((v) => (v.band = "HIGH"))],
    ["a blank reason", changed((v) => (v.reason = " \n"))],
    ["a missing reason", changed((v) => delete v.reason)],
    [
      "a day that does not exist",
      changed((v) => (v.calculatedOn = "2026-02-30")),
    ],
    ["a Brazilian date", changed((v) => (v.calculatedOn = "23/11/2026"))],
    [
      "a date with a time",
      changed((v) => (v.calculatedOn = "2026-11-23T00:00:00Z")),
    ],
    ["a value that is not a record", "Construtora Exemplo"],
    ["null", null],
  ])("rejects a record with %s and keeps the valid ones", (_, invalid) => {
    const result = parseChurnRiskRecords([record("a"), invalid, record("b")]);

    expect(result.rejected).toBe(1);
    expect(result.records.map((r) => r.customer.id)).toEqual(["a", "b"]);
  });

  it("accepts the three known bands and a leap day", () => {
    const bands = (["high", "medium", "low"] as const).map((band, index) => ({
      ...record(`b${index}`),
      band,
      calculatedOn: "2028-02-29",
    }));

    expect(parseChurnRiskRecords(bands)).toEqual({
      records: bands,
      rejected: 0,
    });
  });

  it("counts every rejected record", () => {
    const result = parseChurnRiskRecords([
      record("a"),
      changed((v) => (v.band = "critical")),
      changed((v) => (v.band = "HIGH")),
    ]);

    expect(result).toEqual({ records: [record("a")], rejected: 2 });
  });

  it("rejects every record when none is valid", () => {
    expect(parseChurnRiskRecords([{}, 42])).toEqual({
      records: [],
      rejected: 2,
    });
  });

  it("drops fields the record does not define", () => {
    const withExtra = { ...record("a"), internalScore: 0.93 };

    expect(parseChurnRiskRecords([withExtra]).records[0]).toEqual(record("a"));
  });

  it.each<[string, unknown]>([
    ["an object", { records: [] }],
    ["undefined", undefined],
    ["text", "[]"],
  ])("fails when the answer is %s instead of a list", (_, input) => {
    expect(() => parseChurnRiskRecords(input)).toThrow();
  });

  it("never lets a rejected record replace a valid one of the same customer", () => {
    const older = { ...record("A"), calculatedOn: "2026-11-16" };
    const newerWithoutSeller = changed((v) => {
      customer(v).id = "A";
      v.calculatedOn = "2026-11-23";
      delete v.seller;
    });

    const { records, rejected } = parseChurnRiskRecords([
      older,
      newerWithoutSeller,
    ]);

    expect(rejected).toBe(1);
    expect(selectAtRisk(records).records).toEqual([older]);
  });
});
