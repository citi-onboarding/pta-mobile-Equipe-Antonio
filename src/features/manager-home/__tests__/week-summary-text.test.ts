import { buildWeekSummaryText } from "../week-summary-text";

const WEEK = { start: "2026-11-30", end: "2026-12-06" };

describe("buildWeekSummaryText", () => {
  it("writes the week, total, comparison, sellers and states", () => {
    const text = buildWeekSummaryText({
      week: WEEK,
      revenueCents: 17200000,
      previousCents: 16480000,
      isSample: false,
      sellers: [
        { name: "Carla", totalCents: 100 },
        { name: "Patrícia", totalCents: 500 },
      ],
      states: [{ name: "PE", totalCents: 900 }],
    });
    expect(text).toMatch(/^Semana de 30\/11 a 06\/12 — faturamento R\$/);
    expect(text).toContain("4,4% acima da semana anterior");
    expect(text).toMatch(
      /Por vendedor: Patrícia R\$\s?5,00; Carla R\$\s?1,00\./,
    );
    expect(text).toMatch(/Por estado: PE R\$\s?9,00\./);
  });

  it("keeps the five largest rows", () => {
    const sellers = Array.from({ length: 7 }, (_, i) => ({
      name: `V${i}`,
      totalCents: (i + 1) * 100,
    }));
    const text = buildWeekSummaryText({
      week: WEEK,
      revenueCents: 1,
      previousCents: 0,
      isSample: false,
      sellers,
    });
    expect(text).toContain("V6");
    expect(text).toContain("V2");
    expect(text).not.toContain("V1 ");
    expect(text).not.toContain("Por estado");
  });

  it("marks example data", () => {
    const text = buildWeekSummaryText({
      week: WEEK,
      revenueCents: 1,
      previousCents: 0,
      isSample: true,
    });
    expect(text.startsWith("Dados de exemplo · Semana de")).toBe(true);
  });
});
