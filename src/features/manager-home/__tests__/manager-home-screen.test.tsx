import { AccessibilityInfo, Platform, StyleSheet } from "react-native";

import {
  fireEvent,
  renderWithProviders,
  screen,
  TEST_METRICS,
  waitFor,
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

async function openBox(title: string) {
  await fireEvent.press(screen.getByRole("button", { name: `Abrir ${title}` }));
}

async function closeBox(title: string) {
  await fireEvent.press(
    screen.getByRole("button", { name: `Fechar ${title}` }),
  );
}

const openedBox = () => within(screen.getByTestId("open-box"));

const RETAINED = {
  version: 3,
  risk: null,
  week: OVERVIEW.week,
  weeklyRevenueCents: OVERVIEW.weeklyRevenueCents,
  previousWeeklyRevenueCents: OVERVIEW.previousWeeklyRevenueCents,
  lateCustomers: OVERVIEW.lateCustomers,
  fetchedAt: "2026-11-24T14:32:00.000Z",
  sessionActiveAt: "2026-11-24T14:32:00.000Z",
} as const;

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
      card("card-revenue").getByText(
        "14,5% acima da semana anterior (R$ 161.135,37)",
      ),
    ).toBeOnTheScreen();
    expect(card("card-late").getByText("12 clientes")).toBeOnTheScreen();
    for (const testID of ["card-revenue", "card-late"]) {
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
      name: /Risco de perda, —, não foi possível carregar/,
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
      name: /Risco de perda, 23 clientes, 9 alto · 14 médio, calculado em 07\/12\/2026, Nota provisória/,
    });
    expect(within(riskCard).getByText("9 alto · 14 médio")).toBeOnTheScreen();
    expect(
      within(riskCard).getByText("Nota provisória: dias sem comprar"),
    ).toBeOnTheScreen();
    await fireEvent.press(riskCard);
    expect(onOpenRiskList).toHaveBeenCalledTimes(1);
  });

  it.each([
    [3000000, 4000000, "25,0% abaixo da semana anterior (R$ 40.000,00)"],
    [
      4000000,
      4000000,
      "0,0% de diferença para a semana anterior (R$ 40.000,00)",
    ],
    [224100, 200000, "12,1% acima da semana anterior (R$ 2.000,00)"],
    [175900, 200000, "12,1% abaixo da semana anterior (R$ 2.000,00)"],
    [
      999600,
      1000000,
      "0,0% de diferença para a semana anterior (R$ 10.000,00)",
    ],
  ])(
    "formats real comparison for %i cents against %i cents",
    async (weeklyRevenueCents, previousWeeklyRevenueCents, expected) => {
      await renderOverview({
        weeklyRevenueCents,
        previousWeeklyRevenueCents,
        isSample: false,
      });
      expect(card("card-revenue").getByText(expected)).toBeOnTheScreen();
    },
  );

  describe("overview layout", () => {
    it("uses the v2 page, section headings, and shared indicator cards", async () => {
      await renderWithProviders(
        <ManagerHomeScreen overview={OVERVIEW} onOpenRiskList={jest.fn()} />,
      );

      expect(
        screen.getByTestId("page-background").props.className.split(/\s+/),
      ).toContain("bg-surface");
      for (const name of [LAST_WEEK, "Hoje"]) {
        expect(
          screen.getByRole("header", { name }).props.className.split(/\s+/),
        ).toEqual(
          expect.arrayContaining(["font-display", "text-base", "text-ink"]),
        );
      }
      for (const indicator of screen.getAllByTestId(/^card-/)) {
        expect(indicator.props.className.split(/\s+/)).toEqual(
          expect.arrayContaining([
            "rounded-lg",
            "border",
            "border-line",
            "bg-surface-raised",
          ]),
        );
      }
      expect(
        screen.getByTestId("card-risk").props.className.split(/\s+/),
      ).toContain("active:bg-surface-alt");
      expect(
        card("card-revenue")
          .getByText("Faturamento")
          .props.className.split(/\s+/),
      ).toEqual(expect.arrayContaining(["font-medium", "text-sm"]));
    });

    it("shows the three indicators in order", async () => {
      await renderOverview();

      const cards = screen
        .getAllByTestId(/^card-/)
        .map((element) => element.props.testID);
      expect(cards).toEqual(["card-revenue", "card-late", "card-risk"]);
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
      expect(week.queryByTestId("card-late")).not.toBeOnTheScreen();
      expect(week.queryByTestId("card-risk")).not.toBeOnTheScreen();

      const today = within(screen.getByTestId("section-today"));
      expect(today.getByRole("header", { name: "Hoje" })).toBeOnTheScreen();
      expect(today.getByTestId("card-late")).toBeOnTheScreen();
      expect(today.getByTestId("card-risk")).toBeOnTheScreen();
      expect(today.queryByTestId("card-revenue")).not.toBeOnTheScreen();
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

      const revenue = card("card-revenue");
      // The chart legend names a bar "Semana passada"; the period must not repeat.
      expect(revenue.queryByText(/Semana passada \(/)).not.toBeOnTheScreen();
      expect(revenue.queryByText(/16\/11.*22\/11/)).not.toBeOnTheScreen();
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
      expect(revenue.getByText("Faturamento")).toBeOnTheScreen();
      expect(revenue.getByText("R$ 48.250,00")).toBeOnTheScreen();
      expect(
        revenue.getByText("12% acima da semana anterior (R$ 43.080,36)"),
      ).toBeOnTheScreen();
    });

    it.each([
      [3000000, 4000000, "25% abaixo da"],
      [4000000, 4000000, "0% de diferença para a"],
      [4500000, 4000000, "13% acima da"],
      [3500000, 4000000, "13% abaixo da"],
      [6300000, 4000000, "58% acima da"],
      [1700000, 4000000, "58% abaixo da"],
      [3984000, 4000000, "0% de diferença para a"],
    ])(
      "describes %i cents against %i cents",
      async (weeklyRevenueCents, previousWeeklyRevenueCents, change) => {
        await renderOverview({
          weeklyRevenueCents,
          previousWeeklyRevenueCents,
        });

        expect(
          card("card-revenue").getByText(
            `${change} semana anterior (R$ 40.000,00)`,
          ),
        ).toBeOnTheScreen();
      },
    );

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

  describe("late customers indicator", () => {
    it("shows how many customers are late and the overdue total", async () => {
      await renderOverview();

      const late = card("card-late");
      expect(late.getByText("Em atraso")).toBeOnTheScreen();
      expect(late.getByText("6 clientes")).toBeOnTheScreen();
      expect(late.getByText("R$ 18.500,50 vencidos")).toBeOnTheScreen();
    });

    it("counts one late customer in the singular", async () => {
      await renderOverview({ lateCustomers: { count: 1, overdueCents: 100 } });

      expect(card("card-late").getByText("1 cliente")).toBeOnTheScreen();
    });

    it("says no receivable is overdue when no customer is late", async () => {
      await renderOverview({ lateCustomers: { count: 0, overdueCents: 0 } });

      const late = card("card-late");
      expect(late.getByText("0 clientes")).toBeOnTheScreen();
      expect(late.getByText("nenhum título vencido")).toBeOnTheScreen();
    });
  });

  describe("at-risk customers indicator", () => {
    it("shows how many customers are at high and at medium risk", async () => {
      await renderOverview();

      const risk = card("card-risk");
      expect(risk.getByText("Risco de perda")).toBeOnTheScreen();
      expect(risk.getByText("5 clientes")).toBeOnTheScreen();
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
      "Risco de perda, 5 clientes, 3 alto · 2 médio, calculado em 07/12/2026, Nota provisória: dias sem comprar";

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

      const buttons = within(screen.getByTestId("section-today")).getAllByRole(
        "button",
      );
      // The revenue indicator itself is text; only the summary action under
      // it is a button.
      expect(
        within(screen.getByTestId("section-week"))
          .getAllByRole("button")
          .map((button) => button.props.accessibilityLabel)
          // The chart's weeks are buttons of their own.
          .filter((label) => !/^Semana de /.test(label)),
        // No clipboard here, as on a phone: the share sheet stands in.
      ).toEqual(["Compartilhar resumo", "Resumo da semana"]);
      expect(buttons).toHaveLength(1);
      expect(buttons[0]).toHaveProp("testID", "card-risk");
    });

    it("keeps the risk indicator as text when nothing opens the list", async () => {
      await renderOverview();

      expect(
        within(screen.getByTestId("section-today")).queryAllByRole("button"),
      ).toHaveLength(0);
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

      for (const testID of ["card-revenue", "card-late"]) {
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

      for (const testID of ["card-revenue", "card-late", "card-risk"]) {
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
    it.each(["R$ 48.250,00", "6 clientes", "R$ 18.500,50 vencidos"])(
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
          "Faturamento, R$ 48.250,00, 12% acima da semana anterior (R$ 43.080,36), dados de exemplo",
        ),
      ).toBeOnTheScreen();
      expect(
        screen.getByLabelText(
          "Risco de perda, 5 clientes, 3 alto · 2 médio, calculado em 07/12/2026, Nota provisória: dias sem comprar",
        ),
      ).toBeOnTheScreen();
    });

    it("announces the overview and section headers in reading order", async () => {
      await renderOverview();

      const headers = screen
        .getAllByRole("header")
        .map((element) => element.props.children);
      expect(headers).toEqual([
        "Boa tarde",
        LAST_WEEK,
        "Hoje",
        "Detalhes da semana",
        "Pautas da semana",
        "Análise de vendas",
        "Clientes em atraso",
      ]);
    });
  });
});

describe("board layout of the overview summary", () => {
  const REAL = {
    weeklyRevenueCents: 3000000,
    previousWeeklyRevenueCents: 4000000,
    isSample: false,
  };

  it("opens with today's date and a greeting without a name", async () => {
    jest.setSystemTime(new Date(2026, 11, 7, 9, 0));
    await renderOverview();

    expect(screen.getByText("Segunda, 7 de dezembro")).toBeOnTheScreen();
    expect(screen.getByText("Bom dia")).toBeOnTheScreen();
  });

  it.each([
    [15, "Boa tarde"],
    [20, "Boa noite"],
  ])("greets at %i h with %s", async (hour, greeting) => {
    jest.setSystemTime(new Date(2026, 11, 7, hour, 0));
    await renderOverview();

    expect(screen.getByText(greeting)).toBeOnTheScreen();
  });

  it("puts a lower revenue and its comparison in one summary", async () => {
    await renderOverview(REAL);

    const revenue = card("card-revenue");
    expect(revenue.getByText("R$ 30.000,00")).toBeOnTheScreen();
    expect(
      revenue.getByText("25,0% abaixo da semana anterior (R$ 40.000,00)"),
    ).toBeOnTheScreen();
  });

  it("says when revenue is above the week before", async () => {
    await renderOverview({
      weeklyRevenueCents: 18450000,
      previousWeeklyRevenueCents: 16113537,
      isSample: false,
    });

    expect(
      card("card-revenue").getByText(
        "14,5% acima da semana anterior (R$ 161.135,37)",
      ),
    ).toBeOnTheScreen();
  });

  it("has no separate comparison indicator", async () => {
    await renderOverview(REAL);

    expect(screen.getByTestId("card-revenue")).toBeOnTheScreen();
    expect(screen.queryByTestId("card-comparison")).not.toBeOnTheScreen();
  });

  it("shows late and at-risk customers, with a list only for risk", async () => {
    const onOpenRiskList = jest.fn();
    await renderWithProviders(
      <ManagerHomeScreen
        overview={{ ...OVERVIEW, isSample: false }}
        onOpenRiskList={onOpenRiskList}
      />,
    );

    const late = card("card-late");
    expect(late.getByText("Em atraso")).toBeOnTheScreen();
    expect(late.getByText("6 clientes")).toBeOnTheScreen();
    expect(late.getByText("R$ 18.500,50 vencidos")).toBeOnTheScreen();
    expect(late.queryByText("Ver lista")).not.toBeOnTheScreen();

    const risk = card("card-risk");
    expect(risk.getByText("Risco de perda")).toBeOnTheScreen();
    expect(risk.getByText("5 clientes")).toBeOnTheScreen();
    expect(risk.getByText("3 alto · 2 médio")).toBeOnTheScreen();

    await fireEvent.press(risk.getByText("Ver lista"));
    expect(onOpenRiskList).toHaveBeenCalledTimes(1);
  });
});

describe("opening the overdue list from the summary", () => {
  const COMPANY = "Mercado Aurora Exemplo";
  const WITH_DETAILS: ManagerOverview = {
    ...OVERVIEW,
    isSample: false,
    overdueDetails: [
      {
        customerCode: "C1",
        companyName: COMPANY,
        seller: "Helena",
        state: "PE",
        overdueCents: 1850050,
        maxDaysOverdue: 5,
        receivables: [],
      },
    ],
  };

  it("lists the overdue customers from the late figure", async () => {
    await renderWithProviders(<ManagerHomeScreen overview={WITH_DETAILS} />);
    expect(screen.queryByTestId("open-box")).not.toBeOnTheScreen();

    await fireEvent.press(card("card-late").getByText("Ver lista"));

    expect(
      openedBox().getByRole("header", { name: "Clientes em atraso" }),
    ).toBeOnTheScreen();
    expect(openedBox().getByText(COMPANY)).toBeOnTheScreen();
  });

  it("offers no list when only retained figures are shown", async () => {
    await renderWithProviders(
      <ManagerHomeScreen
        storedFigures={{
          version: 3,
          risk: null,
          week: OVERVIEW.week,
          weeklyRevenueCents: OVERVIEW.weeklyRevenueCents,
          previousWeeklyRevenueCents: OVERVIEW.previousWeeklyRevenueCents,
          lateCustomers: OVERVIEW.lateCustomers,
          fetchedAt: "2026-11-24T14:32:00.000Z",
          sessionActiveAt: "2026-11-24T14:32:00.000Z",
        }}
      />,
    );

    expect(card("card-late").queryByText("Ver lista")).not.toBeOnTheScreen();
  });

  it("offers no list when no customer is late", async () => {
    await renderWithProviders(
      <ManagerHomeScreen
        overview={{
          ...WITH_DETAILS,
          lateCustomers: { count: 0, overdueCents: 0 },
          overdueDetails: [],
        }}
      />,
    );

    expect(card("card-late").queryByText("Ver lista")).not.toBeOnTheScreen();
  });
});

describe("revenue history in the summary", () => {
  const WEEK = { start: "2026-11-30", end: "2026-12-06" };
  const LEGEND = [
    "Abaixo da faixa",
    "Na faixa normal",
    "Acima da faixa",
    "Semana escolhida",
  ];

  function history() {
    return within(
      within(screen.getByTestId("section-week")).getByTestId("revenue-history"),
    );
  }

  it("shows no example chart beside a real reading, until the back serves the history", async () => {
    await renderOverview({ week: WEEK, isSample: false });

    expect(screen.queryByTestId("revenue-history")).not.toBeOnTheScreen();
    expect(screen.queryByText("Dados de exemplo")).not.toBeOnTheScreen();
    expect(screen.queryByText("R$ 172 mil")).not.toBeOnTheScreen();
    for (const name of LEGEND) {
      expect(screen.queryByText(name)).not.toBeOnTheScreen();
    }
    expect(card("card-revenue").getByText("R$ 48.250,00")).toBeOnTheScreen();
  });

  it("shows 13 example weeks inside the revenue summary of the example", async () => {
    await renderOverview({ week: WEEK });

    expect(history().getAllByTestId("history-bar")).toHaveLength(13);
    expect(history().getByText("Dados de exemplo")).toBeOnTheScreen();
    expect(history().getByText("últimas 13 semanas")).toBeOnTheScreen();
    expect(history().getByText("semana passada")).toBeOnTheScreen();
  });

  it("starts twelve weeks before the last closed week", async () => {
    await renderOverview({ week: WEEK });

    expect(history().getByText("07/09")).toBeOnTheScreen();
  });

  it("names the chosen week's amount above its bar", async () => {
    await renderOverview({ week: WEEK });

    expect(history().getByText("R$ 172 mil")).toBeOnTheScreen();
  });

  it("makes every week a button and starts on the last closed week", async () => {
    await renderOverview({ week: WEEK });

    expect(
      history().getAllByRole("button", { name: /^Semana de / }),
    ).toHaveLength(13);
    expect(
      history().getByRole("button", { name: /^Semana de 30\/11/ }),
    ).toBeSelected();
    expect(
      screen.getByRole("header", { name: "Semana passada (30/11 a 06/12)" }),
    ).toBeOnTheScreen();
  });

  it("changes the figure, the comparison and the dates above when another week is tapped", async () => {
    await renderOverview({ week: WEEK });

    await fireEvent.press(
      history().getByRole("button", { name: /^Semana de 12\/10/ }),
    );

    expect(
      screen.getByRole("header", { name: "Semana de 12/10 a 18/10" }),
    ).toBeOnTheScreen();
    const revenue = card("card-revenue");
    expect(revenue.getByText("R$ 188.000,00")).toBeOnTheScreen();
    expect(
      revenue.getByText(/acima da semana anterior \(R\$ 134\.000,00\)/),
    ).toBeOnTheScreen();
    expect(history().getByText("R$ 188 mil")).toBeOnTheScreen();
    expect(history().getByText("semana de 12/10")).toBeOnTheScreen();
    expect(
      history().getByRole("button", { name: /^Semana de 12\/10/ }),
    ).toBeSelected();
    expect(
      history().getByRole("button", { name: /^Semana de 30\/11/ }),
    ).not.toBeSelected();
  });

  it("returns to the closed week when its bar is tapped again", async () => {
    await renderOverview({ week: WEEK });

    await fireEvent.press(
      history().getByRole("button", { name: /^Semana de 12\/10/ }),
    );
    await fireEvent.press(
      history().getByRole("button", { name: /^Semana de 30\/11/ }),
    );

    expect(
      screen.getByRole("header", { name: "Semana passada (30/11 a 06/12)" }),
    ).toBeOnTheScreen();
    expect(card("card-revenue").getByText("R$ 48.250,00")).toBeOnTheScreen();
  });

  it("says there is nothing to compare the first example week with", async () => {
    await renderOverview({ week: WEEK });

    await fireEvent.press(
      history().getByRole("button", { name: /^Semana de 07\/09/ }),
    );

    expect(
      screen.getByRole("header", { name: "Semana de 07/09 a 13/09" }),
    ).toBeOnTheScreen();
    expect(
      card("card-revenue").getByText("sem semana anterior para comparar"),
    ).toBeOnTheScreen();
  });

  it("names the colors and the example range, with no verdict", async () => {
    await renderOverview({ week: WEEK });

    for (const name of LEGEND) {
      expect(history().getByText(name)).toBeOnTheScreen();
    }
    expect(
      history().getByText(
        /^Faixa normal \(metade central das últimas 12 semanas\): R\$ [\d.,]+ a R\$ [\d.,]+$/,
      ),
    ).toBeOnTheScreen();
    expect(
      screen.queryByText(/(Dentro|Acima|Abaixo|Fora) do normal/),
    ).not.toBeOnTheScreen();
  });

  it("describes the example weeks to a screen reader", async () => {
    await renderOverview({ week: WEEK });

    const label: string = history().getByLabelText(
      /^Gráfico de exemplo das 12 semanas anteriores/,
    ).props.accessibilityLabel;
    const counts = label.match(/(\d+) abaixo, (\d+) na faixa e (\d+) acima/);
    expect(counts).not.toBeNull();
    expect(
      counts!.slice(1).reduce((total, count) => total + Number(count), 0),
    ).toBe(12);
  });

  it("shows no history with only retained figures", async () => {
    await renderWithProviders(
      <ManagerHomeScreen
        storedFigures={{
          version: 3,
          risk: null,
          week: WEEK,
          weeklyRevenueCents: OVERVIEW.weeklyRevenueCents,
          previousWeeklyRevenueCents: OVERVIEW.previousWeeklyRevenueCents,
          lateCustomers: OVERVIEW.lateCustomers,
          fetchedAt: "2026-12-07T14:32:00.000Z",
          sessionActiveAt: "2026-12-07T14:32:00.000Z",
        }}
      />,
    );

    expect(screen.queryByTestId("revenue-history")).not.toBeOnTheScreen();
    for (const name of LEGEND) {
      expect(screen.queryByText(name)).not.toBeOnTheScreen();
    }
    expect(screen.queryByText(/Faixa normal/)).not.toBeOnTheScreen();
  });

  it("replaces the separate pacing panel", async () => {
    await renderOverview({ week: WEEK });

    expect(
      screen.queryByText("Ritmo das últimas 13 semanas"),
    ).not.toBeOnTheScreen();
  });
});

describe("weekly agenda on the overview", () => {
  const SUBJECTS = [
    {
      signals: ["Prazo de aviso próximo"],
      customer: "Construtora Exemplo Vinte e Dois",
      seller: "Helena",
      reason:
        "O prazo para avisar sobre a renovação do contrato vence em poucos dias.",
    },
    {
      signals: ["Risco alto", "Em atraso"],
      customer: "Comercial Exemplo Vinte e Três",
      seller: "Renato",
      reason: "Comprava toda semana e está há um mês sem comprar.",
    },
    {
      signals: ["Em atraso"],
      customer: "Elétrica Exemplo Vinte e Quatro",
      seller: "Helena",
      reason: "Tem o maior valor vencido há mais de 30 dias.",
    },
  ];

  const agenda = () => within(openedBox().getByTestId("weekly-agenda"));
  const subject = (index: number) =>
    within(agenda().getAllByTestId("agenda-subject")[index]!);
  const summary = () => screen.getByTestId("agenda-summary");

  async function renderAgenda() {
    await renderOverview();
    await openBox("Pautas da semana");
  }

  async function handle(index: number) {
    await fireEvent.press(subject(index).getByText("Já tratei"));
  }

  it("counts the open example subjects under the greeting", async () => {
    await renderOverview();

    expect(summary()).toHaveTextContent(
      "3 assuntos de exemplo pedem a sua atenção.",
    );
  });

  it("lists three example subjects with their signals and reasons", async () => {
    await renderAgenda();

    expect(agenda().getByText("Dados de exemplo")).toBeOnTheScreen();
    expect(agenda().getByText("0 de 3 tratados")).toBeOnTheScreen();
    expect(agenda().getAllByTestId("agenda-subject")).toHaveLength(3);
    SUBJECTS.forEach(({ signals, customer, seller, reason }, index) => {
      for (const text of [...signals, customer, seller, reason]) {
        expect(subject(index).getByText(text)).toBeOnTheScreen();
      }
    });
  });

  it("marks a subject as handled, then undoes it", async () => {
    await renderAgenda();

    await handle(0);

    expect(
      subject(0).getByText("Marcado como tratado · 15:00"),
    ).toBeOnTheScreen();
    expect(agenda().getByText("1 de 3 tratados")).toBeOnTheScreen();
    expect(summary()).toHaveTextContent(
      "2 assuntos de exemplo pedem a sua atenção.",
    );

    await fireEvent.press(subject(0).getByText("Desfazer"));

    expect(
      subject(0).queryByText(/Marcado como tratado/),
    ).not.toBeOnTheScreen();
    expect(subject(0).getByText("Já tratei")).toBeOnTheScreen();
    expect(agenda().getByText("0 de 3 tratados")).toBeOnTheScreen();
  });

  it("says the agenda is up to date once every subject is handled", async () => {
    await renderAgenda();

    await handle(0);
    await handle(1);
    expect(summary()).toHaveTextContent(
      "1 assunto de exemplo pede a sua atenção.",
    );
    await handle(2);

    expect(agenda().getByText("Pauta em dia")).toBeOnTheScreen();
    expect(summary()).toHaveTextContent("Pauta em dia.");
  });

  it("explains the provisional order on request", async () => {
    await renderAgenda();
    expect(agenda().queryByText(/Regra provisória/)).not.toBeOnTheScreen();

    await fireEvent.press(agenda().getByText("Por que nesta ordem?"));

    expect(agenda().getByText(/Regra provisória/)).toBeOnTheScreen();
  });

  it("previews a message to the seller without sending it", async () => {
    await renderAgenda();

    await fireEvent.press(subject(1).getByText("Falar com Renato"));

    expect(screen.getByText("Demonstração: nada é enviado.")).toBeOnTheScreen();
    expect(
      screen.getByText(/^Renato, .*Comercial Exemplo Vinte e Três/),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Fechar" }));

    await waitFor(() =>
      expect(
        screen.queryByText("Demonstração: nada é enviado."),
      ).not.toBeOnTheScreen(),
    );
    expect(subject(1).getByText("Já tratei")).toBeOnTheScreen();
  });

  it("shows no agenda with only retained figures", async () => {
    await renderWithProviders(
      <ManagerHomeScreen
        storedFigures={{
          version: 3,
          risk: null,
          week: OVERVIEW.week,
          weeklyRevenueCents: OVERVIEW.weeklyRevenueCents,
          previousWeeklyRevenueCents: OVERVIEW.previousWeeklyRevenueCents,
          lateCustomers: OVERVIEW.lateCustomers,
          fetchedAt: "2026-11-24T14:32:00.000Z",
          sessionActiveAt: "2026-11-24T14:32:00.000Z",
        }}
      />,
    );

    expect(screen.queryByTestId("weekly-agenda")).not.toBeOnTheScreen();
    expect(screen.queryByTestId("agenda-summary")).not.toBeOnTheScreen();
  });
});

describe("sales analysis of the closed week", () => {
  const row = (name: string, totalCents: number, previous: number) => ({
    name,
    totalCents,
    previousTotalCents: previous,
  });
  const SELLERS = [
    row("Henrique Paiva", 6000000, 5900000),
    row("Davi Coelho", 8450000, 7010000),
    row("Gustavo Leme", 4000000, 0),
  ].map(({ name, ...amounts }) => ({ seller: name, ...amounts }));
  const STATES = [
    row("PE", 11000000, 9500000),
    row("AL", 3000000, 4000000),
    row("PB", 4450000, 4100000),
  ].map(({ name, ...amounts }) => ({ state: name, ...amounts }));
  const UNAVAILABLE =
    "O portal não envia o cruzamento entre vendedor e estado.";

  const analysis = () => within(openedBox().getByTestId("sales-analysis"));
  const rows = (testID: "seller-row" | "state-row") =>
    analysis()
      .queryAllByTestId(testID)
      .map((element) => within(element));
  const total = () => within(screen.getByTestId("sales-total"));

  async function renderSales(changes: Partial<ManagerOverview> = {}) {
    await renderOverview({
      isSample: false,
      weeklyRevenueCents: 18550000,
      bySeller: SELLERS,
      byState: STATES,
      ...changes,
    });
    await openBox("Análise de vendas");
  }

  async function choose(filter: "Vendedor" | "Estado", option: string) {
    await fireEvent.press(
      analysis().getByRole("button", { name: new RegExp(`^${filter}:`) }),
    );
    await fireEvent.press(screen.getByRole("radio", { name: option }));
  }

  it("lists both groupings from the largest amount", async () => {
    await renderSales();

    expect(analysis().getByText("Por vendedor")).toBeOnTheScreen();
    expect(analysis().getByText("Por estado")).toBeOnTheScreen();
    const expected = [
      ["seller-row", 0, "Davi Coelho", "R$ 84.500,00", "+20,5%"],
      ["seller-row", 1, "Henrique Paiva", "R$ 60.000,00", "+1,7%"],
      ["seller-row", 2, "Gustavo Leme", "R$ 40.000,00", "sem comparação"],
      ["state-row", 0, "PE", "R$ 110.000,00", "+15,8%"],
      ["state-row", 1, "PB", "R$ 44.500,00", "+8,5%"],
      ["state-row", 2, "AL", "R$ 30.000,00", "-25,0%"],
    ] as const;
    for (const [testID, index, ...texts] of expected) {
      for (const text of texts) {
        expect(rows(testID)[index]!.getByText(text)).toBeOnTheScreen();
      }
    }
  });

  it("says a row with no earlier revenue has no comparison", async () => {
    await renderSales();

    const sofia = rows("seller-row")[2]!;
    expect(sofia.getByText("sem comparação")).toBeOnTheScreen();
    expect(sofia.queryByText(/%/)).not.toBeOnTheScreen();
  });

  it("heads the analysis with the chosen seller and explains the states", async () => {
    await renderSales();

    await choose("Vendedor", "Davi Coelho");

    expect(total().getByText("R$ 84.500,00")).toBeOnTheScreen();
    expect(
      total().getByText("20,5% acima da semana anterior (R$ 70.100,00)"),
    ).toBeOnTheScreen();
    expect(rows("seller-row")).toHaveLength(1);
    expect(rows("state-row")).toHaveLength(0);
    expect(analysis().getByText(UNAVAILABLE)).toBeOnTheScreen();
  });

  it("applies only the state chosen after a seller", async () => {
    await renderSales();

    await choose("Vendedor", "Davi Coelho");
    await choose("Estado", "AL");

    expect(total().getByText("R$ 30.000,00")).toBeOnTheScreen();
    expect(
      total().getByText("25,0% abaixo da semana anterior (R$ 40.000,00)"),
    ).toBeOnTheScreen();
    expect(rows("state-row")).toHaveLength(1);
    expect(rows("seller-row")).toHaveLength(0);
    expect(
      analysis().getByRole("button", { name: "Vendedor: Todos" }),
    ).toBeOnTheScreen();
  });

  it("returns both groupings when the filter is cleared", async () => {
    await renderSales();
    await choose("Vendedor", "Davi Coelho");

    await fireEvent.press(analysis().getByText("Limpar filtro"));

    expect(rows("seller-row")).toHaveLength(3);
    expect(rows("state-row")).toHaveLength(3);
    expect(analysis().queryByText(UNAVAILABLE)).not.toBeOnTheScreen();
    expect(screen.queryByTestId("sales-total")).not.toBeOnTheScreen();
  });

  it("states the revenue that no seller row carries", async () => {
    await renderSales();

    expect(
      analysis().getByText(
        "R$ 1.000,00 da semana não aparecem em nenhum vendedor.",
      ),
    ).toBeOnTheScreen();
  });

  describe("when the portal sends each seller's revenue by state", () => {
    const cross = (
      seller: string,
      state: string,
      totalCents: number,
      previousTotalCents: number,
    ) => ({ seller, state, totalCents, previousTotalCents });
    const CROSSING = [
      cross("Davi Coelho", "PE", 5000000, 4000000),
      cross("Davi Coelho", "PB", 3450000, 3010000),
      cross("Henrique Paiva", "PE", 3000000, 3500000),
      cross("Henrique Paiva", "AL", 3000000, 2400000),
      cross("Gustavo Leme", "PE", 3000000, 2000000),
      cross("Gustavo Leme", "PB", 1000000, 0),
    ];
    const renderCrossing = () => renderSales({ bySellerAndState: CROSSING });

    it("shows a seller in every state where the seller sold", async () => {
      await renderCrossing();

      await choose("Vendedor", "Davi Coelho");

      expect(total().getByText("R$ 84.500,00")).toBeOnTheScreen();
      expect(
        total().getByText("Davi Coelho · todos os estados"),
      ).toBeOnTheScreen();
      expect(rows("seller-row")).toHaveLength(1);
      expect(
        rows("state-row").map(
          (row) => row.getByText(/^[A-Z]{2}$/).props.children,
        ),
      ).toEqual(["PE", "PB"]);
      expect(rows("state-row")[0]!.getByText("R$ 50.000,00")).toBeOnTheScreen();
      expect(analysis().queryByText(UNAVAILABLE)).not.toBeOnTheScreen();
    });

    it("shows every seller of a state", async () => {
      await renderCrossing();

      await choose("Estado", "PE");

      expect(total().getByText("R$ 110.000,00")).toBeOnTheScreen();
      expect(total().getByText("todos os vendedores · PE")).toBeOnTheScreen();
      expect(rows("state-row")).toHaveLength(1);
      expect(
        rows("seller-row").map(
          (row) =>
            row.getByText(/^[A-ZÁ-Ú][a-zá-ú]+ [A-Z][a-zá-ú]+$/).props.children,
        ),
      ).toEqual(["Davi Coelho", "Henrique Paiva", "Gustavo Leme"]);
    });

    it("keeps only that seller in only that state when both are chosen", async () => {
      await renderCrossing();

      await choose("Vendedor", "Davi Coelho");
      await choose("Estado", "PB");

      expect(total().getByText("R$ 34.500,00")).toBeOnTheScreen();
      expect(total().getByText("Davi Coelho · PB")).toBeOnTheScreen();
      expect(rows("seller-row")).toHaveLength(1);
      expect(rows("state-row")).toHaveLength(1);
      expect(
        rows("seller-row")[0]!.getByText("R$ 34.500,00"),
      ).toBeOnTheScreen();
    });

    it("offers only the states the chosen seller sold in", async () => {
      await renderCrossing();

      await choose("Vendedor", "Davi Coelho");
      await fireEvent.press(
        analysis().getByRole("button", { name: /^Estado:/ }),
      );

      expect(screen.getByRole("radio", { name: "PB" })).toBeOnTheScreen();
      expect(screen.queryByRole("radio", { name: "AL" })).not.toBeOnTheScreen();
    });

    it("offers every state alphabetically, even one only the crossing names", async () => {
      await renderSales({
        bySellerAndState: [...CROSSING, cross("Davi Coelho", "BA", 10, 0)],
      });

      await fireEvent.press(
        analysis().getByRole("button", { name: /^Estado:/ }),
      );

      expect(
        screen
          .getAllByRole("radio")
          .map((option) => option.props.accessibilityLabel),
      ).toEqual(["Todos", "AL", "BA", "PB", "PE"]);
    });
  });

  it("says when the reading has no breakdown", async () => {
    await renderSales({ bySeller: [], byState: [] });

    expect(
      analysis().getByText("Nenhum recorte disponível nesta leitura."),
    ).toBeOnTheScreen();
    expect(rows("seller-row")).toHaveLength(0);
  });
});

describe("week details as boxes", () => {
  const TITLES = [
    "Pautas da semana",
    "Análise de vendas",
    "Clientes em atraso",
  ];
  const HIDDEN = { includeHiddenElements: true };
  const REAL: Partial<ManagerOverview> = {
    isSample: false,
    bySeller: [
      { seller: "Davi Coelho", totalCents: 100, previousTotalCents: 50 },
    ],
    byState: [{ state: "PE", totalCents: 100, previousTotalCents: 50 }],
    contracts: [
      {
        number: "CT-1",
        customer: { code: "EX-1", companyName: "Construtora Aurora Exemplo" },
        endsOn: "2027-01-31",
        noticeDeadline: "2026-12-20",
        situation: "notify_by",
        hasAmendment: false,
      },
    ],
  };

  const details = () => within(screen.getByTestId("week-details"));
  const indicator = (title: string) =>
    details().getByRole("button", { name: `Ver ${title}` });

  it("holds the three boxes in order, each with “Ver tudo”", async () => {
    await renderOverview(REAL);

    expect(
      details().getByRole("header", { name: "Detalhes da semana" }),
    ).toBeOnTheScreen();
    const boxes = details().getAllByTestId("week-box");
    expect(boxes).toHaveLength(3);
    TITLES.forEach((title, index) => {
      const box = within(boxes[index]!);
      expect(box.getByRole("header", { name: title })).toBeOnTheScreen();
      expect(
        box.getByRole("button", { name: `Abrir ${title}` }),
      ).toBeOnTheScreen();
      expect(box.getByText("Ver tudo")).toBeOnTheScreen();
    });
  });

  it("previews the content with no actions or filters", async () => {
    await renderOverview(REAL);

    const [agenda, sales, overdue] = details().getAllByTestId("week-box");
    expect(
      within(agenda!).getByText("Construtora Aurora Exemplo", HIDDEN),
    ).toBeTruthy();
    expect(within(sales!).getByText("Davi Coelho", HIDDEN)).toBeTruthy();
    expect(
      within(overdue!).getByText("6 clientes · R$ 18.500,50", HIDDEN),
    ).toBeTruthy();
    for (const action of ["Já tratei", /^Falar com/, "Por que nesta ordem?"]) {
      expect(details().queryByText(action, HIDDEN)).toBeNull();
    }
    expect(
      details().queryByRole("button", {
        ...HIDDEN,
        name: /^(Vendedor|Estado):/,
      }),
    ).toBeNull();
  });

  it.each(TITLES)("opens “%s” and closes it", async (title) => {
    await renderOverview(REAL);
    expect(screen.queryByTestId("open-box")).not.toBeOnTheScreen();

    await openBox(title);
    expect(openedBox().getByRole("header", { name: title })).toBeOnTheScreen();

    await closeBox(title);
    expect(screen.queryByTestId("open-box")).not.toBeOnTheScreen();
  });

  it("closes an open box with the device's back action", async () => {
    await renderOverview(REAL);
    await openBox("Pautas da semana");

    await fireEvent(screen.getByTestId("open-box"), "requestClose");

    expect(screen.queryByTestId("open-box")).not.toBeOnTheScreen();
  });

  it("keeps the handled mark after closing the box", async () => {
    await renderOverview();
    await openBox("Pautas da semana");
    await fireEvent.press(openedBox().getAllByText("Já tratei")[0]!);

    await closeBox("Pautas da semana");
    await openBox("Pautas da semana");

    expect(
      openedBox().getByText("Marcado como tratado · 15:00"),
    ).toBeOnTheScreen();
  });

  it("keeps the chosen seller after closing the box", async () => {
    await renderOverview(REAL);
    await openBox("Análise de vendas");
    await fireEvent.press(
      openedBox().getByRole("button", { name: /^Vendedor:/ }),
    );
    await fireEvent.press(screen.getByRole("radio", { name: "Davi Coelho" }));

    await closeBox("Análise de vendas");
    await openBox("Análise de vendas");

    expect(
      openedBox().getByRole("button", { name: "Vendedor: Davi Coelho" }),
    ).toBeOnTheScreen();
  });

  it("marks the indicator of the box in view", async () => {
    await renderOverview(REAL);
    expect(indicator("Pautas da semana")).toBeSelected();

    // Each box is 310 wide with a gap of 12.
    await fireEvent.scroll(screen.getByTestId("week-rail"), {
      nativeEvent: { contentOffset: { x: 322, y: 0 } },
    });
    expect(indicator("Análise de vendas")).toBeSelected();
    expect(indicator("Pautas da semana")).not.toBeSelected();

    await fireEvent.press(indicator("Clientes em atraso"));
    expect(indicator("Clientes em atraso")).toBeSelected();
  });

  it("shows no section with only retained figures", async () => {
    await renderWithProviders(<ManagerHomeScreen storedFigures={RETAINED} />);

    expect(screen.queryByTestId("week-details")).not.toBeOnTheScreen();
    expect(screen.queryByText("Detalhes da semana")).not.toBeOnTheScreen();
  });
});

describe("overdue customers box", () => {
  const title = (number: number, amountCents: number, daysOverdue: number) => ({
    number,
    amountCents,
    dueOn: "2026-11-14",
    daysOverdue,
  });
  const customer = (
    code: string,
    companyName: string,
    receivables: ReturnType<typeof title>[],
  ) => ({
    customerCode: code,
    companyName,
    seller: "Helena",
    state: "PE",
    overdueCents: receivables.reduce((sum, item) => sum + item.amountCents, 0),
    maxDaysOverdue: Math.max(...receivables.map((item) => item.daysOverdue)),
    receivables,
  });
  const OVERDUE: Partial<ManagerOverview> = {
    isSample: false,
    lateCustomers: { count: 2, overdueCents: 180000 },
    overdueDetails: [
      customer("C1", "Mercado Aurora Exemplo", [
        title(101, 100000, 10),
        title(102, 50000, 30),
        title(103, 20000, 31),
      ]),
      customer("C2", "Oficina Boreal Exemplo", [
        title(201, 7000, 90),
        title(202, 3000, 91),
      ]),
    ],
  };

  async function renderBox(changes: Partial<ManagerOverview> = {}) {
    await renderOverview({ ...OVERDUE, ...changes });
    await openBox("Clientes em atraso");
  }

  const box = () => within(openedBox().getByTestId("overdue-box"));

  it("splits the overdue amount by the age of each title", async () => {
    await renderBox();

    expect(box().getByText("2 clientes · R$ 1.800,00")).toBeOnTheScreen();
    const ranges = box().getAllByTestId("age-range");
    const expected = [
      ["até 30 dias", "R$ 1.500,00"],
      ["31 a 60 dias", "R$ 200,00"],
      ["61 a 90 dias", "R$ 70,00"],
      ["mais de 90 dias", "R$ 30,00"],
    ];
    expect(ranges).toHaveLength(expected.length);
    expected.forEach(([label, amount], index) => {
      const range = within(ranges[index]!);
      expect(range.getByText(label!)).toBeOnTheScreen();
      expect(range.getByText(amount!)).toBeOnTheScreen();
    });
  });

  it("lists each late customer with its titles", async () => {
    await renderBox();

    for (const text of [
      "Mercado Aurora Exemplo",
      "R$ 1.700,00",
      "Helena · PE · 31 dias de atraso",
      "Título 101 · 14/11/2026 · R$ 1.000,00",
      "Oficina Boreal Exemplo",
      "Helena · PE · 91 dias de atraso",
      "Título 202 · 14/11/2026 · R$ 30,00",
    ]) {
      expect(box().getByText(text)).toBeOnTheScreen();
    }
    expect(screen.queryByText("Ver lista de atrasos")).not.toBeOnTheScreen();
    expect(screen.queryByText("Detalhes dos atrasos")).not.toBeOnTheScreen();
  });

  it("states the amount that no title carries", async () => {
    await renderBox({ lateCustomers: { count: 2, overdueCents: 190000 } });

    expect(
      box().getByText("R$ 100,00 não pertencem a nenhuma faixa."),
    ).toBeOnTheScreen();
  });

  it("says nothing about a remainder when the titles add up", async () => {
    await renderBox();

    expect(box().queryByText(/nenhuma faixa/)).not.toBeOnTheScreen();
  });

  it("says no title is overdue when no customer is late", async () => {
    await renderBox({
      lateCustomers: { count: 0, overdueCents: 0 },
      overdueDetails: [],
    });

    expect(
      box().getByText("Nenhum título vencido nesta leitura."),
    ).toBeOnTheScreen();
    expect(box().queryAllByTestId("age-range")).toHaveLength(0);
  });

  it("draws the same split on the late customers figure", async () => {
    await renderOverview(OVERDUE);

    expect(
      card("card-late").getByTestId("late-ages", {
        includeHiddenElements: true,
      }),
    ).toBeTruthy();
  });

  it("draws no split with only retained figures", async () => {
    await renderWithProviders(<ManagerHomeScreen storedFigures={RETAINED} />);

    expect(
      screen.queryByTestId("late-ages", { includeHiddenElements: true }),
    ).toBeNull();
  });
});
