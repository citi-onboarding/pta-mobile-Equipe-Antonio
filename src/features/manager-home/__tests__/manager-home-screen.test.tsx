import { StyleSheet } from "react-native";

import {
  renderWithProviders,
  screen,
  TEST_METRICS,
  within,
} from "@test/render";

import { ManagerHomeScreen } from "../index";
import type { ManagerOverview } from "../types";

const OVERVIEW: ManagerOverview = {
  weeklyRevenueCents: 4825000,
  previousWeeklyRevenueCents: 4308036,
  lateCustomers: { count: 6, overdueCents: 1850050 },
  riskCustomers: { high: 3, medium: 2 },
};

function renderOverview(changes: Partial<ManagerOverview> = {}) {
  return renderWithProviders(
    <ManagerHomeScreen overview={{ ...OVERVIEW, ...changes }} />,
  );
}

function card(testID: string) {
  return within(screen.getByTestId(testID));
}

describe("ManagerHomeScreen", () => {
  describe("overview layout", () => {
    it("shows the four indicators in the order the task lists them", async () => {
      await renderOverview();

      const cards = screen
        .getAllByTestId(/^card-/)
        .map((element) => element.props.testID);
      expect(cards).toEqual([
        "card-revenue",
        "card-comparison",
        "card-late",
        "card-risk",
      ]);
    });

    it("keeps the content clear of the system bars", async () => {
      await renderOverview();

      const style = StyleSheet.flatten(
        screen.getByTestId("manager-home").props.style,
      );
      expect(style.paddingTop).toBeGreaterThanOrEqual(TEST_METRICS.insets.top);
      expect(style.paddingBottom).toBeGreaterThanOrEqual(
        TEST_METRICS.insets.bottom,
      );
    });
  });

  describe("weekly revenue indicator", () => {
    it("shows the revenue and its rise against the previous week", async () => {
      await renderOverview();

      const revenue = card("card-revenue");
      expect(revenue.getByText("Faturamento da semana")).toBeOnTheScreen();
      expect(revenue.getByText("R$ 48.250,00")).toBeOnTheScreen();
      expect(revenue.getByText("+12% vs. semana anterior")).toBeOnTheScreen();
    });

    it("shows a fall with a minus sign", async () => {
      await renderOverview({
        weeklyRevenueCents: 3000000,
        previousWeeklyRevenueCents: 4000000,
      });

      expect(
        card("card-revenue").getByText("-25% vs. semana anterior"),
      ).toBeOnTheScreen();
    });

    it("shows an unchanged revenue without a sign", async () => {
      await renderOverview({
        weeklyRevenueCents: 4000000,
        previousWeeklyRevenueCents: 4000000,
      });

      expect(
        card("card-revenue").getByText("0% vs. semana anterior"),
      ).toBeOnTheScreen();
    });

    it("says there is nothing to compare when the previous week had no revenue", async () => {
      await renderOverview({ previousWeeklyRevenueCents: 0 });

      const revenue = card("card-revenue");
      expect(
        revenue.getByText("sem semana anterior para comparar"),
      ).toBeOnTheScreen();
      expect(revenue.queryByText(/%/)).not.toBeOnTheScreen();
    });
  });

  describe("previous week comparison indicator", () => {
    it("shows the change and the previous week's revenue", async () => {
      await renderOverview();

      const comparison = card("card-comparison");
      expect(
        comparison.getByText("Comparação com a semana anterior"),
      ).toBeOnTheScreen();
      expect(comparison.getByText("+12%")).toBeOnTheScreen();
      expect(
        comparison.getByText("R$ 43.080,36 na semana anterior"),
      ).toBeOnTheScreen();
    });

    it("rounds a rise of exactly 12.5% up to 13%", async () => {
      await renderOverview({
        weeklyRevenueCents: 4500000,
        previousWeeklyRevenueCents: 4000000,
      });

      expect(card("card-comparison").getByText("+13%")).toBeOnTheScreen();
    });

    it("rounds a fall of exactly 12.5% to -13%", async () => {
      await renderOverview({
        weeklyRevenueCents: 3500000,
        previousWeeklyRevenueCents: 4000000,
      });

      expect(card("card-comparison").getByText("-13%")).toBeOnTheScreen();
    });

    it("rounds a rise of exactly 57.5% up to 58%", async () => {
      await renderOverview({
        weeklyRevenueCents: 6300000,
        previousWeeklyRevenueCents: 4000000,
      });

      expect(card("card-comparison").getByText("+58%")).toBeOnTheScreen();
    });

    it("rounds a fall of exactly 57.5% to -58%", async () => {
      await renderOverview({
        weeklyRevenueCents: 1700000,
        previousWeeklyRevenueCents: 4000000,
      });

      expect(card("card-comparison").getByText("-58%")).toBeOnTheScreen();
    });

    it("never shows -0% for a fall below half a percent", async () => {
      await renderOverview({
        weeklyRevenueCents: 996000,
        previousWeeklyRevenueCents: 1000000,
      });

      const comparison = card("card-comparison");
      expect(comparison.getByText("0%")).toBeOnTheScreen();
      expect(comparison.queryByText("-0%")).not.toBeOnTheScreen();
    });

    it("shows a dash when there is nothing to compare", async () => {
      await renderOverview({ previousWeeklyRevenueCents: 0 });

      const comparison = card("card-comparison");
      expect(comparison.getByText("—")).toBeOnTheScreen();
      expect(
        comparison.getByText("sem semana anterior para comparar"),
      ).toBeOnTheScreen();
    });
  });

  describe("late customers indicator", () => {
    it("shows how many customers are late and the overdue total", async () => {
      await renderOverview();

      const late = card("card-late");
      expect(late.getByText("Clientes em atraso")).toBeOnTheScreen();
      expect(late.getByText("6")).toBeOnTheScreen();
      expect(late.getByText("R$ 18.500,50 vencidos")).toBeOnTheScreen();
    });

    it("says no receivable is overdue when no customer is late", async () => {
      await renderOverview({ lateCustomers: { count: 0, overdueCents: 0 } });

      const late = card("card-late");
      expect(late.getByText("0")).toBeOnTheScreen();
      expect(late.getByText("nenhum título vencido")).toBeOnTheScreen();
    });
  });

  describe("at-risk customers indicator", () => {
    it("shows how many customers are at high and at medium risk", async () => {
      await renderOverview();

      const risk = card("card-risk");
      expect(risk.getByText("Clientes em risco")).toBeOnTheScreen();
      expect(risk.getByText("3 alto · 2 médio")).toBeOnTheScreen();
    });

    it("shows zeros when no customer is at risk", async () => {
      await renderOverview({ riskCustomers: { high: 0, medium: 0 } });

      expect(card("card-risk").getByText("0 alto · 0 médio")).toBeOnTheScreen();
    });
  });

  it("shows the sample numbers when opened without data", async () => {
    await renderWithProviders(<ManagerHomeScreen />);

    const revenue = card("card-revenue");
    expect(revenue.getByText("R$ 48.250,00")).toBeOnTheScreen();
    expect(revenue.getByText("+12% vs. semana anterior")).toBeOnTheScreen();
  });
});
