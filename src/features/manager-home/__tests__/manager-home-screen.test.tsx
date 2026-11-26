import { AccessibilityInfo, Platform, StyleSheet } from "react-native";

import {
  renderWithProviders,
  screen,
  TEST_METRICS,
  within,
} from "@test/render";
import { setConnection } from "@test/mocks/connection";

import { ManagerHomeScreen } from "../index";
import type { ManagerOverview } from "../types";

const OVERVIEW: ManagerOverview = {
  weeklyRevenueCents: 4825000,
  previousWeeklyRevenueCents: 4308036,
  lateCustomers: { count: 6, overdueCents: 1850050 },
  riskCustomers: { high: 3, medium: 2 },
  updatedAt: new Date(2026, 10, 24, 14, 32),
  isSample: true,
  weekStart: new Date(2026, 10, 16),
  weekEnd: new Date(2026, 10, 22),
};

const NOTICE = "Sem conexão. Mostrando os últimos números carregados.";

const LAST_WEEK = "Semana passada (seg a dom), de 16/11 a 22/11";

const TODAY = "Situação de hoje";

const NOW = new Date(2026, 10, 24, 15, 0);

function renderOverview(changes: Partial<ManagerOverview> = {}) {
  return renderWithProviders(
    <ManagerHomeScreen overview={{ ...OVERVIEW, ...changes }} />,
  );
}

function card(testID: string) {
  return within(screen.getByTestId(testID));
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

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

    it("separates the week's indicators from today's, the week first", async () => {
      await renderOverview();

      const sections = screen
        .getAllByTestId(/^section-/)
        .map((element) => element.props.testID);
      expect(sections).toEqual(["section-week", "section-today"]);

      const week = within(screen.getByTestId("section-week"));
      expect(
        week.getByRole("header", { name: "Semana passada" }),
      ).toBeOnTheScreen();
      expect(week.getByTestId("card-revenue")).toBeOnTheScreen();
      expect(week.getByTestId("card-comparison")).toBeOnTheScreen();
      expect(week.queryByTestId("card-late")).not.toBeOnTheScreen();
      expect(week.queryByTestId("card-risk")).not.toBeOnTheScreen();

      const today = within(screen.getByTestId("section-today"));
      expect(today.getByRole("header", { name: "Hoje" })).toBeOnTheScreen();
      expect(today.getByTestId("card-late")).toBeOnTheScreen();
      expect(today.getByTestId("card-risk")).toBeOnTheScreen();
      expect(today.queryByTestId("card-revenue")).not.toBeOnTheScreen();
      expect(today.queryByTestId("card-comparison")).not.toBeOnTheScreen();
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

  describe("last closed week", () => {
    it("on a Sunday, shows the week before the one that ends that day", async () => {
      jest.setSystemTime(new Date(2026, 10, 29, 23, 59));
      await renderWithProviders(<ManagerHomeScreen />);

      const revenue = card("card-revenue");
      expect(
        revenue.getByText("Semana passada (seg a dom), de 16/11 a 22/11"),
      ).toBeOnTheScreen();
      expect(revenue.queryByText(/23\/11 a 29\/11/)).not.toBeOnTheScreen();
    });

    it("on a Monday, from midnight on, shows the week that ended yesterday", async () => {
      jest.setSystemTime(new Date(2026, 10, 30, 0, 0));
      await renderWithProviders(<ManagerHomeScreen />);

      expect(
        card("card-revenue").getByText(
          "Semana passada (seg a dom), de 23/11 a 29/11",
        ),
      ).toBeOnTheScreen();
    });

    it("shows a week that crosses the turn of the year", async () => {
      jest.setSystemTime(new Date(2027, 0, 4, 8, 0));
      await renderWithProviders(<ManagerHomeScreen />);

      expect(
        card("card-revenue").getByText(
          "Semana passada (seg a dom), de 28/12 a 03/01",
        ),
      ).toBeOnTheScreen();
    });

    it("says which week both revenue indicators show", async () => {
      await renderOverview();

      expect(card("card-revenue").getByText(LAST_WEEK)).toBeOnTheScreen();
      expect(card("card-comparison").getByText(LAST_WEEK)).toBeOnTheScreen();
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
      expect(late.getByText(TODAY)).toBeOnTheScreen();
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
      expect(risk.getByText(TODAY)).toBeOnTheScreen();
      expect(risk.getByText("3 alto · 2 médio")).toBeOnTheScreen();
    });

    it("shows zeros when no customer is at risk", async () => {
      await renderOverview({ riskCustomers: { high: 0, medium: 0 } });

      expect(card("card-risk").getByText("0 alto · 0 médio")).toBeOnTheScreen();
    });
  });

  describe("sample data and update time", () => {
    it("shows the sample numbers, marked as sample data, when opened without data", async () => {
      await renderWithProviders(<ManagerHomeScreen />);

      const revenue = card("card-revenue");
      expect(revenue.getByText("R$ 48.250,00")).toBeOnTheScreen();
      expect(revenue.getByText("+12% vs. semana anterior")).toBeOnTheScreen();
      expect(revenue.getByText(LAST_WEEK)).toBeOnTheScreen();
      expect(screen.getAllByText("dados de exemplo")).toHaveLength(4);
      expect(screen.getByText("atualizado às 15:00")).toBeOnTheScreen();
    });

    it("marks every indicator as sample data", async () => {
      await renderOverview();

      for (const testID of [
        "card-revenue",
        "card-comparison",
        "card-late",
        "card-risk",
      ]) {
        expect(card(testID).getByText("dados de exemplo")).toBeOnTheScreen();
      }
    });

    it("does not mark real numbers as sample data", async () => {
      await renderOverview({ isSample: false });

      expect(screen.queryByText("dados de exemplo")).not.toBeOnTheScreen();
    });

    it("shows when the numbers were obtained", async () => {
      await renderOverview();

      expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
    });

    it("keeps two digits in early hours", async () => {
      await renderOverview({ updatedAt: new Date(2026, 10, 24, 7, 5) });

      expect(screen.getByText("atualizado às 07:05")).toBeOnTheScreen();
    });

    it("adds the day and month when the numbers are from an earlier day", async () => {
      await renderOverview({ updatedAt: new Date(2026, 10, 23, 14, 32) });

      expect(
        screen.getByText("atualizado em 23/11 às 14:32"),
      ).toBeOnTheScreen();
    });

    it("keeps the update time when the screen redraws later", async () => {
      jest.setSystemTime(new Date(2026, 10, 24, 14, 32));
      const { rerender } = await renderWithProviders(<ManagerHomeScreen />);

      jest.setSystemTime(new Date(2026, 10, 24, 14, 40));
      await rerender(<ManagerHomeScreen />);

      expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
      expect(screen.queryByText("atualizado às 14:40")).not.toBeOnTheScreen();
    });
  });

  describe("no-connection notice", () => {
    it("tells the manager when the phone has no connection", async () => {
      setConnection(false);
      await renderOverview();

      expect(screen.getByText("Sem conexão")).toBeOnTheScreen();
      expect(
        screen.getByText("Mostrando os últimos números carregados."),
      ).toBeOnTheScreen();
    });

    it("marks the notice as an alert, without a live region", async () => {
      setConnection(false);
      await renderOverview();

      const notice = screen.getByRole("alert", { name: NOTICE });
      expect(notice.props.accessibilityLiveRegion).toBeUndefined();
    });

    it("has the screen reader say the notice once when the connection is lost", async () => {
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      const { rerender } = await renderOverview();
      expect(announce).not.toHaveBeenCalled();

      setConnection(false);
      await rerender(<ManagerHomeScreen overview={OVERVIEW} />);
      await rerender(<ManagerHomeScreen overview={OVERVIEW} />);

      expect(announce).toHaveBeenCalledTimes(1);
      expect(announce).toHaveBeenCalledWith(NOTICE);
    });

    it("says the notice again when the connection is lost a second time", async () => {
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      setConnection(false);
      const { rerender } = await renderOverview();

      setConnection(true);
      await rerender(<ManagerHomeScreen overview={OVERVIEW} />);
      setConnection(false);
      await rerender(<ManagerHomeScreen overview={OVERVIEW} />);

      expect(announce).toHaveBeenCalledTimes(2);
    });

    it("says nothing while the connection state is unknown", async () => {
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      setConnection(null);
      await renderOverview();

      expect(announce).not.toHaveBeenCalled();
    });

    it("keeps the indicators and the update time while offline", async () => {
      setConnection(false);
      await renderOverview();

      for (const testID of [
        "card-revenue",
        "card-comparison",
        "card-late",
        "card-risk",
      ]) {
        expect(screen.getByTestId(testID)).toBeOnTheScreen();
      }
      expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
    });

    it("removes the notice when the connection returns", async () => {
      setConnection(false);
      const { rerender } = await renderOverview();
      expect(screen.getByText("Sem conexão")).toBeOnTheScreen();

      setConnection(true);
      await rerender(<ManagerHomeScreen overview={OVERVIEW} />);

      expect(screen.queryByText("Sem conexão")).not.toBeOnTheScreen();
    });

    it("warns on an Android network without internet", async () => {
      jest.replaceProperty(Platform, "OS", "android");
      setConnection(true, false);
      await renderOverview();

      expect(screen.getByText("Sem conexão")).toBeOnTheScreen();
    });

    it("does not warn while the connection state is unknown", async () => {
      setConnection(null);
      await renderOverview();

      expect(screen.queryByText("Sem conexão")).not.toBeOnTheScreen();
    });

    it("does not warn while the phone is online", async () => {
      await renderOverview();

      expect(screen.queryByText("Sem conexão")).not.toBeOnTheScreen();
    });

    it("keeps the update time when the connection drops later", async () => {
      jest.setSystemTime(new Date(2026, 10, 24, 14, 32));
      const { rerender } = await renderWithProviders(<ManagerHomeScreen />);

      jest.setSystemTime(new Date(2026, 10, 24, 14, 40));
      setConnection(false);
      await rerender(<ManagerHomeScreen />);

      expect(screen.getByText("Sem conexão")).toBeOnTheScreen();
      expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
    });
  });

  describe("accessibility", () => {
    it("reads each indicator as one sentence", async () => {
      await renderOverview();

      expect(
        screen.getByLabelText(
          "Faturamento da semana, Semana passada (seg a dom), de 16/11 a 22/11, R$ 48.250,00, +12% vs. semana anterior, dados de exemplo",
        ),
      ).toBeOnTheScreen();
      expect(
        screen.getByLabelText(
          "Clientes em risco, Situação de hoje, 3 alto · 2 médio, dados de exemplo",
        ),
      ).toBeOnTheScreen();
    });

    it("announces the overview title as a header that names no week", async () => {
      await renderOverview();

      expect(
        screen.getByRole("header", { name: "Visão geral" }),
      ).toBeOnTheScreen();
      expect(screen.queryByText("Esta semana")).not.toBeOnTheScreen();
    });

    it("announces the overview title and then the two section titles as headers", async () => {
      await renderOverview();

      const headers = screen
        .getAllByRole("header")
        .map((element) => element.props.children);
      expect(headers).toEqual(["Visão geral", "Semana passada", "Hoje"]);
    });
  });
});
