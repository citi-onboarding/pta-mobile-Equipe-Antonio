import { AccessibilityInfo, Platform, StyleSheet } from "react-native";

import {
  fireEvent,
  renderWithProviders,
  screen,
  TEST_METRICS,
  within,
} from "@test/render";
import { setConnection } from "@test/mocks/connection";
import { storedFigures } from "@test/mocks/dashboard";

import { ManagerHomeScreen } from "../index";
import type { ManagerOverview } from "../types";
import type { StoredFigures } from "@/services/storage/last-figures";

const OVERVIEW: ManagerOverview = {
  weeklyRevenueCents: 4825000,
  previousWeeklyRevenueCents: 4308036,
  lateCustomers: { count: 6, overdueCents: 1850050 },
  riskCustomers: {
    high: 3,
    medium: 2,
    scoredOn: "2026-12-07",
    source: "days_rule",
  },
  updatedAt: new Date(2026, 10, 24, 14, 32),
  isSample: true,
  week: { start: "2026-11-16", end: "2026-11-22" },
};

const NOTICE = "Sem conexão. Mostrando os últimos números carregados.";

const LAST_WEEK = "Semana passada (16/11 a 22/11)";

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
  it("shows loading without illustrative revenue or overdue numbers", async () => {
    await renderWithProviders(<ManagerHomeScreen loading />);
    expect(screen.getByText("Carregando números…")).toBeOnTheScreen();
    expect(screen.queryByTestId("card-revenue")).not.toBeOnTheScreen();
    expect(screen.queryByTestId("card-late")).not.toBeOnTheScreen();
    expect(screen.queryByTestId("card-risk")).not.toBeOnTheScreen();
  });

  it("shows a retryable error without inventing financial values", async () => {
    const onRetry = jest.fn();
    await renderWithProviders(
      <ManagerHomeScreen error="load" onRetry={onRetry} />,
    );
    expect(
      screen.getByRole("alert", {
        name: "Não foi possível carregar os números",
      }),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("card-revenue")).not.toBeOnTheScreen();
    expect(screen.queryByTestId("card-risk")).not.toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar de novo" }),
    );
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["load", undefined, "Não foi possível carregar os números"],
    ["refresh", OVERVIEW, "Não foi possível atualizar os números"],
  ] as const)(
    "has the screen reader say the %s error without the manager moving to it",
    async (error, overview, message) => {
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      await renderWithProviders(
        <ManagerHomeScreen overview={overview} error={error} />,
      );
      expect(announce).toHaveBeenCalledTimes(1);
      expect(announce).toHaveBeenCalledWith(message);
    },
  );

  it("says the error again when a retry fails again, and nothing while loading", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const { rerender } = await renderWithProviders(
      <ManagerHomeScreen error="load" />,
    );
    await rerender(<ManagerHomeScreen loading />);
    expect(announce).toHaveBeenCalledTimes(1);

    await rerender(<ManagerHomeScreen error="load" />);
    expect(announce).toHaveBeenCalledTimes(2);
  });

  it("keeps a loaded pair and timestamp visible during a failed refresh", async () => {
    await renderWithProviders(
      <ManagerHomeScreen overview={OVERVIEW} error="refresh" />,
    );
    expect(
      screen.getByRole("alert", {
        name: "Não foi possível atualizar os números",
      }),
    ).toBeOnTheScreen();
    expect(card("card-revenue").getByText("R$ 48.250,00")).toBeOnTheScreen();
    expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
  });

  it("forwards pull to refresh to the caller", async () => {
    const onRefresh = jest.fn();
    await renderWithProviders(
      <ManagerHomeScreen
        overview={OVERVIEW}
        onRefresh={onRefresh}
        refreshing={false}
      />,
    );
    const refreshControl =
      screen.getByTestId("manager-home").props.refreshControl;
    refreshControl.props.onRefresh();
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows real revenue, overdue, and risk values without a sample risk notice", async () => {
    await renderOverview({
      weeklyRevenueCents: 18450000,
      previousWeeklyRevenueCents: 16113537,
      lateCustomers: { count: 12, overdueCents: 2400500 },
      isSample: false,
    });

    expect(card("card-revenue").getByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(
      card("card-revenue").getByText("+14,5% vs. semana anterior"),
    ).toBeOnTheScreen();
    expect(card("card-late").getByText("12")).toBeOnTheScreen();
    for (const testID of ["card-revenue", "card-comparison", "card-late"]) {
      expect(
        card(testID).queryByText("dados de exemplo"),
      ).not.toBeOnTheScreen();
    }
    expect(
      card("card-risk").queryByText("dados de exemplo"),
    ).not.toBeOnTheScreen();
  });

  it("shows the portal calculation date and provisional notice on the risk card", async () => {
    await renderOverview({ isSample: false });

    expect(card("card-risk").getByText("3 alto · 2 médio")).toBeOnTheScreen();
    expect(
      card("card-risk").getByText("calculado em 07/12/2026"),
    ).toBeOnTheScreen();
    expect(
      card("card-risk").getByText("Nota provisória: dias sem comprar"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("card-risk")).toHaveAccessibleName(
      /Nota provisória: dias sem comprar/,
    );
  });

  it("does not show the provisional notice when the model produced the score", async () => {
    await renderOverview({
      isSample: false,
      riskCustomers: {
        high: 9,
        medium: 14,
        scoredOn: "2026-12-07",
        source: "model",
      },
    });

    expect(card("card-risk").getByText("9 alto · 14 médio")).toBeOnTheScreen();
    expect(
      card("card-risk").queryByText("Nota provisória: dias sem comprar"),
    ).not.toBeOnTheScreen();
  });

  it("keeps a pressable unavailable risk card when its request fails", async () => {
    const onOpenRiskList = jest.fn();
    await renderWithProviders(
      <ManagerHomeScreen
        overview={{
          ...OVERVIEW,
          isSample: false,
          riskCustomers: null,
        }}
        onOpenRiskList={onOpenRiskList}
      />,
    );

    const riskCard = screen.getByRole("button", {
      name: /Clientes em risco, —, não foi possível carregar/,
    });
    expect(within(riskCard).getByText("—")).toBeOnTheScreen();
    expect(
      within(riskCard).getByText("não foi possível carregar"),
    ).toBeOnTheScreen();
    await fireEvent.press(riskCard);
    expect(onOpenRiskList).toHaveBeenCalledTimes(1);
  });

  it("shows stored risk aggregates on the transport fallback and keeps the card pressable", async () => {
    const onOpenRiskList = jest.fn();
    await renderWithProviders(
      <ManagerHomeScreen
        storedFigures={storedFigures as unknown as StoredFigures}
        onOpenRiskList={onOpenRiskList}
      />,
    );

    const riskCard = screen.getByRole("button", {
      name: /Clientes em risco, 9 alto · 14 médio, calculado em 07\/12\/2026, Nota provisória/,
    });
    expect(within(riskCard).getByText("9 alto · 14 médio")).toBeOnTheScreen();
    expect(
      within(riskCard).getByText("Nota provisória: dias sem comprar"),
    ).toBeOnTheScreen();
    await fireEvent.press(riskCard);
    expect(onOpenRiskList).toHaveBeenCalledTimes(1);
  });

  it.each([
    [3000000, 4000000, "-25,0%"],
    [4000000, 4000000, "0,0%"],
    [224100, 200000, "+12,1%"],
    [175900, 200000, "-12,1%"],
    [999600, 1000000, "0,0%"],
  ])(
    "formats real comparison for %i cents against %i cents",
    async (weeklyRevenueCents, previousWeeklyRevenueCents, expected) => {
      await renderOverview({
        weeklyRevenueCents,
        previousWeeklyRevenueCents,
        isSample: false,
      });
      expect(card("card-comparison").getByText(expected)).toBeOnTheScreen();
      expect(
        card("card-revenue").getByText(`${expected} vs. semana anterior`),
      ).toBeOnTheScreen();
    },
  );

  describe("overview layout", () => {
    it("shows one accessible DistriLux logo on the overview", async () => {
      await renderOverview();

      const overview = within(screen.getByTestId("manager-home"));
      expect(overview.queryAllByRole("image")).toHaveLength(1);
      expect(
        overview.getByRole("image", { name: "DistriLux" }),
      ).toBeOnTheScreen();
    });

    it("uses the v2 page, section headings, and shared indicator cards", async () => {
      await renderWithProviders(
        <ManagerHomeScreen overview={OVERVIEW} onOpenRiskList={jest.fn()} />,
      );

      expect(
        screen.getByTestId("manager-home").props.className.split(/\s+/),
      ).toContain("bg-surface");
      for (const name of [LAST_WEEK, "Hoje"]) {
        expect(
          screen.getByRole("header", { name }).props.className.split(/\s+/),
        ).toEqual(
          expect.arrayContaining([
            "font-display-semibold",
            "text-lg",
            "text-ink",
          ]),
        );
      }
      for (const indicator of screen.getAllByTestId(/^card-/)) {
        expect(indicator.props.className.split(/\s+/)).toEqual(
          expect.arrayContaining([
            "rounded-lg",
            "border",
            "border-line",
            "bg-surface-raised",
            "p-6",
          ]),
        );
      }
      expect(
        screen.getByTestId("card-risk").props.className.split(/\s+/),
      ).toContain("active:bg-surface-alt");
      expect(
        card("card-revenue")
          .getByText("Faturamento da semana")
          .props.className.split(/\s+/),
      ).toEqual(
        expect.arrayContaining([
          "font-display-semibold",
          "text-[13px]",
          "leading-4",
        ]),
      );
    });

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
      expect(week.getByRole("header", { name: LAST_WEEK })).toBeOnTheScreen();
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

  it("uses the caution tone and icon for the sample and offline notices", async () => {
    setConnection(false);
    await renderOverview();

    const revenue = card("card-revenue");
    expect(
      revenue.getByText("dados de exemplo").props.className.split(/\s+/),
    ).toContain("text-warn");
    expect(
      revenue.getByTestId("status-chip-icon-warn", {
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();

    const offline = screen.getByRole("alert", { name: NOTICE });
    expect(offline.props.className.split(/\s+/)).toContain("bg-warn-bg");
    expect(
      within(offline).getByText("Sem conexão").props.className.split(/\s+/),
    ).toContain("text-warn");
    expect(
      within(offline).getByTestId("status-chip-icon-warn", {
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();
  });

  describe("last closed week", () => {
    it("names the week above the revenue indicators, from its dates", async () => {
      await renderOverview();

      expect(
        within(screen.getByTestId("section-week")).getByRole("header", {
          name: LAST_WEEK,
        }),
      ).toBeOnTheScreen();
    });

    it("does not repeat the week inside the revenue indicators", async () => {
      await renderOverview();

      for (const testID of ["card-revenue", "card-comparison"]) {
        expect(
          card(testID).queryByText(/Semana passada/),
        ).not.toBeOnTheScreen();
        expect(card(testID).queryByText(/16\/11/)).not.toBeOnTheScreen();
      }
    });

    it("writes a week across the year end with its own days and months", async () => {
      await renderOverview({
        week: { start: "2026-12-28", end: "2027-01-03" },
      });

      expect(
        screen.getByRole("header", { name: "Semana passada (28/12 a 03/01)" }),
      ).toBeOnTheScreen();
    });

    it("does not claim a closed week before real readings arrive", async () => {
      await renderWithProviders(<ManagerHomeScreen />);

      expect(screen.queryByTestId("section-week")).not.toBeOnTheScreen();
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

    it.each([0, -100])(
      "says there is nothing to compare when the previous week had %i cents",
      async (previousWeeklyRevenueCents) => {
        await renderOverview({ previousWeeklyRevenueCents });

        const revenue = card("card-revenue");
        expect(
          revenue.getByText("sem semana anterior para comparar"),
        ).toBeOnTheScreen();
        expect(revenue.queryByText(/%/)).not.toBeOnTheScreen();
      },
    );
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

    it.each([0, -100])(
      "shows a dash when the previous week had %i cents",
      async (previousWeeklyRevenueCents) => {
        await renderOverview({ previousWeeklyRevenueCents });

        const comparison = card("card-comparison");
        expect(comparison.getByText("—")).toBeOnTheScreen();
        expect(
          comparison.getByText("sem semana anterior para comparar"),
        ).toBeOnTheScreen();
      },
    );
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
      await renderOverview({
        riskCustomers: {
          high: 0,
          medium: 0,
          scoredOn: "2026-12-07",
          source: "model",
        },
      });

      expect(card("card-risk").getByText("0 alto · 0 médio")).toBeOnTheScreen();
    });
  });

  describe("opening the risk list", () => {
    const RISK_SPOKEN =
      "Clientes em risco, 3 alto · 2 médio, calculado em 07/12/2026, Nota provisória: dias sem comprar";

    it("makes the risk indicator a labeled button that opens the list", async () => {
      const onOpenRiskList = jest.fn();
      await renderWithProviders(
        <ManagerHomeScreen
          overview={OVERVIEW}
          onOpenRiskList={onOpenRiskList}
        />,
      );

      const risk = screen.getByRole("button", { name: RISK_SPOKEN });
      expect(risk).toHaveProp(
        "accessibilityHint",
        "abre a lista de clientes em risco",
      );
      expect(risk).toHaveProp("testID", "card-risk");

      await fireEvent.press(risk);

      expect(onOpenRiskList).toHaveBeenCalledTimes(1);
    });

    it("leaves the other indicators as text, not buttons", async () => {
      await renderWithProviders(
        <ManagerHomeScreen overview={OVERVIEW} onOpenRiskList={jest.fn()} />,
      );

      const buttons = screen.getAllByRole("button");
      expect(buttons).toHaveLength(1);
      expect(buttons[0]).toHaveProp("testID", "card-risk");
    });

    it("keeps the risk indicator as text when nothing opens the list", async () => {
      await renderOverview();

      expect(screen.queryAllByRole("button")).toHaveLength(0);
      expect(screen.getByLabelText(RISK_SPOKEN)).toBeOnTheScreen();
    });
  });

  describe("sample data and update time", () => {
    it("shows no risk card when opened without real or stored data", async () => {
      await renderWithProviders(<ManagerHomeScreen />);

      expect(screen.queryByTestId("card-revenue")).not.toBeOnTheScreen();
      expect(screen.queryByTestId("card-late")).not.toBeOnTheScreen();
      expect(screen.queryByTestId("card-risk")).not.toBeOnTheScreen();
      expect(screen.queryByText(/atualizado às/)).not.toBeOnTheScreen();
    });

    it("marks financial indicators as sample while risk remains real", async () => {
      await renderOverview();

      for (const testID of ["card-revenue", "card-comparison", "card-late"]) {
        expect(card(testID).getByText("dados de exemplo")).toBeOnTheScreen();
      }
      expect(card("card-risk").queryByText("dados de exemplo")).toBeNull();
    });

    it("does not mark risk as sample when numbers are real", async () => {
      await renderOverview({ isSample: false });

      expect(screen.queryAllByText("dados de exemplo")).toHaveLength(0);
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
      const overview = { ...OVERVIEW, updatedAt: new Date() };
      const { rerender } = await renderWithProviders(
        <ManagerHomeScreen overview={overview} />,
      );

      jest.setSystemTime(new Date(2026, 10, 24, 14, 40));
      await rerender(<ManagerHomeScreen overview={overview} />);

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
      const overview = { ...OVERVIEW, updatedAt: new Date() };
      const { rerender } = await renderWithProviders(
        <ManagerHomeScreen overview={overview} />,
      );

      jest.setSystemTime(new Date(2026, 10, 24, 14, 40));
      setConnection(false);
      await rerender(<ManagerHomeScreen overview={overview} />);

      expect(screen.getByText("Sem conexão")).toBeOnTheScreen();
      expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
    });
  });

  describe("tabular figures", () => {
    it.each(["R$ 48.250,00", "6", "R$ 18.500,50 vencidos"])(
      "lines up the digits of %s",
      async (text) => {
        await renderOverview();

        expect(screen.getByText(text)).toHaveStyle({
          fontVariant: ["tabular-nums"],
        });
      },
    );
  });

  describe("accessibility", () => {
    it("reads each indicator as one sentence", async () => {
      await renderOverview();

      expect(
        screen.getByLabelText(
          "Faturamento da semana, R$ 48.250,00, +12% vs. semana anterior, dados de exemplo",
        ),
      ).toBeOnTheScreen();
      expect(
        screen.getByLabelText(
          "Clientes em risco, 3 alto · 2 médio, calculado em 07/12/2026, Nota provisória: dias sem comprar",
        ),
      ).toBeOnTheScreen();
    });

    it("announces only the week and today titles as headers, in this order", async () => {
      await renderOverview();

      const headers = screen
        .getAllByRole("header")
        .map((element) => element.props.children);
      expect(headers).toEqual([LAST_WEEK, "Hoje"]);
    });
  });
});
