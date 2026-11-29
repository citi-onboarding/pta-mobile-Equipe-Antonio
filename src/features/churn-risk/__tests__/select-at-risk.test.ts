import { selectAtRisk } from "../select-at-risk";
import type { ChurnRiskRecord, RiskBand } from "../types";

function record(
  id: string,
  band: RiskBand,
  overrides: { isActive?: boolean; calculatedOn?: string } = {},
): ChurnRiskRecord {
  return {
    customer: {
      id,
      name: `Cliente ${id}`,
      isActive: overrides.isActive ?? true,
    },
    seller: { id: "seller-1", name: "Vendedora" },
    band,
    reason: `motivo de ${id}`,
    calculatedOn: overrides.calculatedOn ?? "2026-11-23",
  };
}

const ids = (records: ChurnRiskRecord[]) => records.map((r) => r.customer.id);

describe("selectAtRisk", () => {
  it("lists high-risk customers before medium-risk customers", () => {
    const { records } = selectAtRisk([
      record("m", "medium"),
      record("h", "high"),
    ]);

    expect(ids(records)).toEqual(["h", "m"]);
  });

  it("keeps the supplied order inside the same band", () => {
    const input = [
      record("a", "high"),
      record("x", "medium"),
      record("b", "high"),
      record("y", "medium"),
    ];

    expect(ids(selectAtRisk(input).records)).toEqual(["a", "b", "x", "y"]);
    expect(ids(selectAtRisk(input).records)).toEqual(["a", "b", "x", "y"]);
  });

  it("leaves out low-risk and inactive customers", () => {
    const { records } = selectAtRisk([
      record("low", "low"),
      record("inactive", "high", { isActive: false }),
      record("kept", "medium"),
    ]);

    expect(ids(records)).toEqual(["kept"]);
  });

  it("lists a customer supplied twice once, with the latest calculation date", () => {
    const { records } = selectAtRisk([
      record("c", "high", { calculatedOn: "2026-11-16" }),
      record("c", "medium", { calculatedOn: "2026-11-23" }),
    ]);

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      band: "medium",
      calculatedOn: "2026-11-23",
    });
  });

  it("keeps the first record of a customer supplied twice on the same date", () => {
    const { records } = selectAtRisk([
      record("c", "medium"),
      record("c", "high"),
    ]);

    expect(records).toHaveLength(1);
    expect(records[0]?.band).toBe("medium");
  });

  it("decides eligibility on the most recent record of a customer", () => {
    const { records } = selectAtRisk([
      record("now-low", "high", { calculatedOn: "2026-11-16" }),
      record("now-low", "low", { calculatedOn: "2026-11-23" }),
      record("now-inactive", "high", { calculatedOn: "2026-11-16" }),
      record("now-inactive", "high", {
        calculatedOn: "2026-11-23",
        isActive: false,
      }),
      record("kept", "medium"),
    ]);

    expect(ids(records)).toEqual(["kept"]);
  });

  it("keeps a customer supplied twice at its first position", () => {
    const { records } = selectAtRisk([
      record("a", "high", { calculatedOn: "2026-11-16" }),
      record("b", "high"),
      record("a", "high", { calculatedOn: "2026-11-23" }),
    ]);

    expect(ids(records)).toEqual(["a", "b"]);
    expect(records[0]?.calculatedOn).toBe("2026-11-23");
  });

  it("counts only the eligible customers", () => {
    const { counts } = selectAtRisk([
      record("h", "high"),
      record("l", "low"),
      record("i", "medium", { isActive: false }),
    ]);

    expect(counts).toEqual({ high: 1, medium: 0 });
  });

  it("counts each band of the listed customers", () => {
    const { counts } = selectAtRisk([
      record("h1", "high"),
      record("m1", "medium"),
      record("h2", "high"),
    ]);

    expect(counts).toEqual({ high: 2, medium: 1 });
  });
});
