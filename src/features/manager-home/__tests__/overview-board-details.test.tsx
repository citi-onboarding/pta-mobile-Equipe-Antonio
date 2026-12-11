import {
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
  within,
} from "@test/render";

import { ManagerHomeScreen } from "../index";
import type { ManagerOverview } from "../types";

const OVERVIEW: ManagerOverview = {
  weeklyRevenueCents: 4825000,
  previousWeeklyRevenueCents: 4308036,
  lateCustomers: { count: 6, overdueCents: 1850050 },
  riskCustomers: {
    high: 3,
    medium: 2,
    scoredOn: "2026-12-07",
    source: "model" as const,
  },
  updatedAt: new Date(2026, 10, 24, 14, 32),
  isSample: true,
  week: { start: "2026-11-16", end: "2026-11-22" },
};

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

const SUMMARY = "Resumo da semana";
const HIDDEN = { includeHiddenElements: true };
const contains = (text: string) =>
  new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

function renderOverview(
  changes: Partial<ManagerOverview> = {},
  props: Partial<React.ComponentProps<typeof ManagerHomeScreen>> = {},
) {
  return renderWithProviders(
    <ManagerHomeScreen overview={{ ...OVERVIEW, ...changes }} {...props} />,
  );
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 10, 24, 15, 0) });
});

afterEach(() => {
  jest.useRealTimers();
});

describe("direction mark of the revenue comparison", () => {
  it.each([
    [4825000, 4308036, "change-up"],
    [3000000, 4000000, "change-down"],
  ])("marks %i against %i with %s", async (current, previous, mark) => {
    await renderOverview({
      weeklyRevenueCents: current,
      previousWeeklyRevenueCents: previous,
    });

    const revenue = within(screen.getByTestId("card-revenue"));
    expect(revenue.getByTestId(mark, HIDDEN)).toBeOnTheScreen();
  });

  it.each([
    ["no difference", 4000000, 4000000],
    ["nothing to compare", 4825000, 0],
  ])("shows no mark for %s", async (_name, current, previous) => {
    await renderOverview({
      weeklyRevenueCents: current,
      previousWeeklyRevenueCents: previous,
    });

    const revenue = within(screen.getByTestId("card-revenue"));
    expect(revenue.queryByTestId("change-up", HIDDEN)).not.toBeOnTheScreen();
    expect(revenue.queryByTestId("change-down", HIDDEN)).not.toBeOnTheScreen();
  });

  it("keeps the sentence as the only thing a screen reader hears", async () => {
    await renderOverview();

    expect(
      screen.getByTestId("change-up", HIDDEN).props.accessibilityElementsHidden,
    ).toBe(true);
    expect(
      screen.getByLabelText(
        /Faturamento, R\$ 48\.250,00, 12% acima da semana anterior/,
      ),
    ).toBeOnTheScreen();
  });

  it("lays a soft blue gradient behind the revenue summary only", async () => {
    await renderOverview();

    expect(
      within(screen.getByTestId("card-revenue")).getByTestId(
        "card-hero-gradient",
        HIDDEN,
      ),
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId("card-late")).queryByTestId(
        "card-hero-gradient",
        HIDDEN,
      ),
    ).not.toBeOnTheScreen();
  });
});

describe("weekly summary for the board", () => {
  it("offers the summary under the revenue", async () => {
    await renderOverview();

    expect(
      within(screen.getByTestId("card-revenue")).getByRole("button", {
        name: SUMMARY,
      }),
    ).toBeOnTheScreen();
  });

  it("previews a message with the week's real figures, sent nowhere", async () => {
    await renderOverview();
    await fireEvent.press(screen.getByRole("button", { name: SUMMARY }));

    expect(
      screen.getByRole("header", {
        name: "Resumo da semana para a diretoria",
      }),
    ).toBeOnTheScreen();
    const message = screen.getByTestId("summary-message");
    expect(message).toHaveTextContent(contains("16/11 a 22/11"));
    expect(message).toHaveTextContent(contains("R$ 48.250,00"));
    expect(message).toHaveTextContent(
      contains("12% acima da semana anterior (R$ 43.080,36)"),
    );
    expect(message).toHaveTextContent(contains("6 clientes"));
    expect(message).toHaveTextContent(contains("R$ 18.500,50"));
    expect(
      screen.getByText("O app não envia nada: copie e cole onde quiser."),
    ).toBeOnTheScreen();
  });

  it("copies the summary from inside the preview, exactly as shown", async () => {
    const written: string[] = [];
    const clipboard = {
      async writeText(this: unknown, text: string) {
        if (this !== clipboard) throw new TypeError("Illegal invocation");
        written.push(text);
      },
    };
    const browser = globalThis.navigator as { clipboard?: unknown };
    Object.defineProperty(browser, "clipboard", {
      value: clipboard,
      configurable: true,
    });
    try {
      await renderOverview();
      await fireEvent.press(screen.getByRole("button", { name: SUMMARY }));
      const sheetText = screen.getByTestId("summary-message").props
        .children as string;

      await fireEvent.press(
        screen.getByRole("button", { name: "Copiar resumo" }),
      );

      expect(written).toEqual([sheetText]);
      expect(await screen.findByText("Resumo copiado.")).toBeOnTheScreen();
    } finally {
      delete browser.clipboard;
    }
  });

  it("closes the preview and leaves the overview as it was", async () => {
    await renderOverview();
    await fireEvent.press(screen.getByRole("button", { name: SUMMARY }));
    await fireEvent.press(screen.getByRole("button", { name: "Fechar" }));

    await waitFor(() =>
      expect(
        screen.queryByText("Resumo da semana para a diretoria"),
      ).not.toBeOnTheScreen(),
    );
    expect(screen.getByRole("button", { name: SUMMARY })).toBeOnTheScreen();
  });

  it("says there is nothing to compare when the previous week had no revenue", async () => {
    await renderOverview({ previousWeeklyRevenueCents: 0 });
    await fireEvent.press(screen.getByRole("button", { name: SUMMARY }));

    expect(screen.getByTestId("summary-message")).toHaveTextContent(
      contains("sem semana anterior para comparar"),
    );
  });

  it("offers no summary while only retained figures are shown", async () => {
    await renderWithProviders(
      <ManagerHomeScreen overview={undefined} storedFigures={RETAINED} />,
    );

    expect(
      screen.queryByRole("button", { name: SUMMARY }),
    ).not.toBeOnTheScreen();
  });
});

describe("dots of the at-risk customers", () => {
  it("draws one dot per customer, high risk first", async () => {
    await renderOverview();

    const dots = within(screen.getByTestId("risk-dots", HIDDEN));
    expect(dots.getAllByTestId("risk-dot-high", HIDDEN)).toHaveLength(3);
    expect(dots.getAllByTestId("risk-dot-medium", HIDDEN)).toHaveLength(2);
    const order = screen
      .getByTestId("risk-dots", HIDDEN)
      .children.map((child) =>
        typeof child === "string" ? child : child.props.testID,
      );
    expect(order).toEqual([
      "risk-dot-high",
      "risk-dot-high",
      "risk-dot-high",
      "risk-dot-medium",
      "risk-dot-medium",
    ]);
  });

  it("draws no dot when no customer is at risk", async () => {
    await renderOverview({
      riskCustomers: {
        high: 0,
        medium: 0,
        scoredOn: "2026-12-07",
        source: "model" as const,
      },
    });

    expect(screen.queryByTestId("risk-dot-high", HIDDEN)).not.toBeOnTheScreen();
    expect(
      screen.queryByTestId("risk-dot-medium", HIDDEN),
    ).not.toBeOnTheScreen();
  });

  it("keeps the counts in words and hides the dots from a screen reader", async () => {
    await renderOverview();

    expect(
      screen.getByTestId("risk-dots", HIDDEN).props.accessibilityElementsHidden,
    ).toBe(true);
    expect(
      within(screen.getByTestId("card-risk")).getByText("3 alto · 2 médio"),
    ).toBeOnTheScreen();
  });
});

describe("synchronization line with its refresh button", () => {
  it("keeps the update time and offers a refresh next to it", async () => {
    const onRefresh = jest.fn();
    await renderOverview({}, { onRefresh });

    const line = within(screen.getByTestId("sync-line"));
    expect(line.getByText("atualizado às 14:32")).toBeOnTheScreen();
    await fireEvent.press(
      line.getByRole("button", { name: "Atualizar números" }),
    );
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows the button as busy while the numbers refresh", async () => {
    await renderOverview({}, { onRefresh: jest.fn(), refreshing: true });

    expect(
      screen.getByRole("button", { name: "Atualizar números" }),
    ).toBeBusy();
  });

  it("offers no button when nothing can refresh", async () => {
    await renderOverview();

    expect(screen.getByText("atualizado às 14:32")).toBeOnTheScreen();
    expect(
      screen.queryByRole("button", { name: "Atualizar números" }),
    ).not.toBeOnTheScreen();
  });
});
