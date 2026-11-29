import type { ComponentProps } from "react";
import { StyleSheet } from "react-native";

import {
  AA_TEXT,
  classColor,
  contrast,
  pairsBelowAA,
  tokenColor,
} from "@test/contrast";
import {
  act,
  fireEvent,
  isHiddenFromAccessibility,
  renderWithProviders,
  screen,
  TEST_METRICS,
  within,
} from "@test/render";
import { setConnection } from "@test/mocks/connection";
import { manualAsync } from "@test/mocks/manual-async";

import { ChurnRiskScreen } from "../index";
import type { ChurnRiskReading, ChurnRiskRecord, RiskBand } from "../types";

const FIRST_ROW_SPOKEN =
  "Construtora Exemplo, carteira de Patrícia, risco Alto, comprou 60% menos nos últimos 3 meses, calculado em 23/11/2026";
const LOADING = "Carregando clientes em risco…";
const EMPTY = "Nenhum cliente em risco agora";
const ERROR = "Não foi possível carregar os clientes em risco.";
const RETRY = "Tentar novamente";
const RETRY_HINT = "Carrega a lista de clientes em risco outra vez";
const BACK = "Voltar para a tela inicial";
const SAMPLE_NOTICE = "dados de exemplo";

function record(
  id: string,
  band: RiskBand,
  reason = `motivo de ${id}`,
): ChurnRiskRecord {
  return {
    customer: { id, name: `Cliente ${id}`, isActive: true },
    seller: { id: "seller-1", name: "Juliana" },
    band,
    reason,
    calculatedOn: "2026-11-23",
  };
}

function renderList(props: Partial<ComponentProps<typeof ChurnRiskScreen>>) {
  return renderWithProviders(<ChurnRiskScreen onBack={jest.fn()} {...props} />);
}

/** Renders the list with a source the test settles by hand. */
async function renderWithManualSource() {
  const { fn: source, call } = manualAsync<ChurnRiskReading>();
  await renderList({ source });
  const settle = async (index: number, outcome: ChurnRiskReading | Error) => {
    await act(async () => {
      if (outcome instanceof Error) call(index).reject(outcome);
      else call(index).resolve(outcome);
    });
  };
  return { source, settle };
}

const rows = () => screen.queryAllByTestId("churn-risk-row");

describe("ChurnRiskScreen", () => {
  describe("sample list", () => {
    it("marks the list as sample data", async () => {
      await renderList({});

      expect(await screen.findByText(SAMPLE_NOTICE)).toBeOnTheScreen();
    });

    it("shows Construtora Exemplo, Carteira de Patrícia, Alto and the reason on the first row", async () => {
      await renderList({});
      await screen.findByText("Construtora Exemplo");

      const first = within(rows()[0]!);
      expect(first.getByText("Construtora Exemplo")).toBeOnTheScreen();
      expect(first.getByText("Carteira de Patrícia")).toBeOnTheScreen();
      expect(first.getByText("Alto")).toBeOnTheScreen();
      expect(
        first.getByText("comprou 60% menos nos últimos 3 meses"),
      ).toBeOnTheScreen();
    });

    it("gives every row a reason, a labeled badge and the calculation date", async () => {
      await renderList({});
      await screen.findByText("Construtora Exemplo");

      expect(rows()).toHaveLength(5);
      for (const row of rows()) {
        const inRow = within(row);
        expect(inRow.getByTestId("risk-band-badge")).toHaveTextContent(
          /^(Alto|Médio)$/,
        );
        expect(inRow.getByText("calculado em 23/11/2026")).toBeOnTheScreen();
        expect(inRow.getByTestId("churn-risk-reason")).toHaveTextContent(/\S/);
      }
    });

    it("counts three high and two medium customers", async () => {
      await renderList({});

      expect(await screen.findByText("3 alto · 2 médio")).toBeOnTheScreen();
      expect(rows()).toHaveLength(5);
    });

    it("shows the calculation date, not the moment the list is opened", async () => {
      jest.useFakeTimers({ now: new Date(2026, 10, 24, 21, 37) });
      try {
        await renderList({});
        await screen.findByText("Construtora Exemplo");

        expect(screen.getAllByText("calculado em 23/11/2026")).toHaveLength(5);
        expect(screen.queryByText(/24\/11\/2026/)).not.toBeOnTheScreen();
        expect(screen.queryByText(/atualizado às/)).not.toBeOnTheScreen();
      } finally {
        jest.useRealTimers();
      }
    });

    it("reads the samples while the phone is offline", async () => {
      setConnection(false);

      await renderList({});

      expect(await screen.findByText("Construtora Exemplo")).toBeOnTheScreen();
    });
  });

  describe("risk band badge", () => {
    it.each([
      ["high", "Alto"],
      ["medium", "Médio"],
    ] as const)(
      "draws the %s band with its own token colors and its name",
      async (band, name) => {
        const { settle } = await renderWithManualSource();
        await settle(0, { records: [record("c", band)], isSample: false });

        const badge = screen.getByTestId("risk-band-badge");
        expect(badge.props.className).toContain(`bg-risk-${band}-soft`);
        expect(within(badge).getByText(name).props.className).toContain(
          `text-risk-${band}-strong`,
        );
      },
    );

    it("takes both badge colors from the tokens, with WCAG AA contrast", () => {
      for (const band of ["high", "medium"]) {
        const soft = tokenColor(`risk.${band}.soft`);
        const strong = tokenColor(`risk.${band}.strong`);

        expect(soft).toMatch(/^#[0-9A-F]{6}$/i);
        expect(strong).toMatch(/^#[0-9A-F]{6}$/i);
        expect(contrast(soft!, strong!)).toBeGreaterThanOrEqual(AA_TEXT);
      }
      expect(tokenColor("risk.high.soft")).not.toBe(
        tokenColor("risk.medium.soft"),
      );
    });

    it.each([
      ["high", "Alto", "triangle", "circle"],
      ["medium", "Médio", "circle", "triangle"],
    ] as const)(
      "draws the %s band, %s, with an alert %s icon in its token color",
      async (band, name, shape, otherShape) => {
        const { settle } = await renderWithManualSource();
        await settle(0, { records: [record("c", band)], isSample: false });

        const badge = screen.getByTestId("risk-band-badge");
        const icon = within(badge).getByTestId(`risk-band-icon-${shape}`, {
          includeHiddenElements: true,
        });
        expect(icon.props.color).toBe(tokenColor(`risk.${band}.strong`));
        expect(
          within(badge).queryByTestId(`risk-band-icon-${otherShape}`, {
            includeHiddenElements: true,
          }),
        ).not.toBeOnTheScreen();
        expect(within(badge).getByText(name)).toBeOnTheScreen();
      },
    );

    it("hides the band icon from screen readers, which hear the band name", async () => {
      await renderList({});
      const firstRow = (await screen.findAllByTestId("churn-risk-row"))[0]!;

      const icon = within(firstRow).getByTestId("risk-band-icon-triangle", {
        includeHiddenElements: true,
      });
      expect(isHiddenFromAccessibility(icon)).toBe(true);
      expect(firstRow).toHaveAccessibleName(FIRST_ROW_SPOKEN);
    });
  });

  describe("seller label", () => {
    it("labels the seller of every row as the owner of the portfolio", async () => {
      await renderList({});
      await screen.findByText("Construtora Exemplo");

      // The list order: the three high-risk customers, then the two medium ones.
      const sellers = ["Patrícia", "Juliana", "Rodrigo", "Carla", "Marcos"];
      expect(rows()).toHaveLength(sellers.length);
      rows().forEach((row, index) => {
        expect(
          within(row).getByText(`Carteira de ${sellers[index]}`),
        ).toBeOnTheScreen();
      });
    });
  });

  describe("unreadable data", () => {
    it("shows the error and the retry instead of a date it cannot print", async () => {
      const { settle } = await renderWithManualSource();

      await settle(0, {
        records: [
          { ...record("c", "high"), calculatedOn: "2026-11-23T00:00:00Z" },
        ],
        isSample: false,
      });

      expect(screen.getByText(ERROR)).toBeOnTheScreen();
      expect(screen.getByRole("button", { name: RETRY })).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
    });
  });

  describe("sample data notice", () => {
    it("is absent when the records are not sample data", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, { records: [record("c", "high")], isSample: false });

      expect(screen.getByText("Cliente c")).toBeOnTheScreen();
      expect(screen.queryByText(SAMPLE_NOTICE)).not.toBeOnTheScreen();
    });

    it("stays next to the empty message for an empty sample", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, { records: [record("c", "low")], isSample: true });

      expect(screen.getByText(EMPTY)).toBeOnTheScreen();
      expect(screen.getByText(SAMPLE_NOTICE)).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
    });
  });

  describe("read states", () => {
    it("indicates loading while the read is pending, and nothing else", async () => {
      await renderWithManualSource();

      expect(screen.getByLabelText(LOADING)).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
      expect(screen.queryByText(EMPTY)).not.toBeOnTheScreen();
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();
      expect(screen.queryByText(SAMPLE_NOTICE)).not.toBeOnTheScreen();
    });

    it("shows the empty message when no customer is at risk", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, { records: [], isSample: false });

      expect(screen.getByText(EMPTY)).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
    });

    it("shows an understandable error and an accessible retry when the read fails", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("HTTP 500"));

      expect(screen.getByRole("alert")).toHaveTextContent(ERROR);
      expect(screen.getByRole("button", { name: RETRY })).toBeOnTheScreen();
      expect(screen.queryByText("HTTP 500")).not.toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
      expect(screen.queryByText(EMPTY)).not.toBeOnTheScreen();
      expect(screen.queryByText(SAMPLE_NOTICE)).not.toBeOnTheScreen();
    });

    it("loads again on retry and replaces the error with the list", async () => {
      const { source, settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));

      await fireEvent.press(screen.getByRole("button", { name: RETRY }));

      expect(source).toHaveBeenCalledTimes(2);
      expect(screen.getByLabelText(LOADING)).toBeOnTheScreen();
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();

      await settle(1, { records: [record("c", "high")], isSample: false });

      expect(rows()).toHaveLength(1);
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();
    });

    it("shows the error again when the retry fails too", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));
      await fireEvent.press(screen.getByRole("button", { name: RETRY }));

      await settle(1, new Error("still offline"));

      expect(screen.getByText(ERROR)).toBeOnTheScreen();
      expect(screen.getByRole("button", { name: RETRY })).toBeOnTheScreen();
    });
  });

  describe("layout and accessibility", () => {
    it("reads each row as one sentence", async () => {
      await renderList({});

      const row = await screen.findByLabelText(FIRST_ROW_SPOKEN);
      expect(row).toHaveProp("accessible", true);
      expect(row).toHaveProp("testID", "churn-risk-row");
    });

    it("offers a labeled back button that forwards the intent", async () => {
      const onBack = jest.fn();
      await renderList({ onBack });

      await fireEvent.press(screen.getByRole("button", { name: BACK }));

      expect(onBack).toHaveBeenCalledTimes(1);
    });

    it("announces the title as a header", async () => {
      await renderList({});

      expect(
        screen.getByRole("header", { name: "Clientes em risco" }),
      ).toBeOnTheScreen();
    });

    it("keeps the content clear of the system bars", async () => {
      await renderList({});

      const style = StyleSheet.flatten(
        screen.getByTestId("churn-risk").props.style,
      );
      expect(style.paddingTop).toBeGreaterThanOrEqual(TEST_METRICS.insets.top);
      expect(style.paddingBottom).toBeGreaterThanOrEqual(
        TEST_METRICS.insets.bottom,
      );
    });

    it("shows a long reason in full", async () => {
      const longReason = `comprou menos ${"e espaçou os pedidos ".repeat(5)}nos últimos meses, depois de anos comprando todo mês`;
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [record("c", "high", longReason)],
        isSample: false,
      });

      expect(longReason.length).toBeGreaterThanOrEqual(120);
      expect(screen.getByText(longReason).props.numberOfLines).toBeUndefined();
    });

    it("keeps the back and retry labels at WCAG AA contrast on the list, at rest and pressed", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));
      const screenFill = classColor(
        screen.getByTestId("churn-risk").props.className,
        "bg-",
      )!;

      const controls = [
        { name: BACK, label: "Voltar" },
        { name: RETRY, label: RETRY },
      ].flatMap(({ name, label }) => {
        const container = screen.getByRole("button", { name }).props.className;
        const ink = classColor(
          screen.getByText(label).props.className,
          "text-",
        )!;
        const resting = classColor(container, "bg-") ?? screenFill;
        const pressed = classColor(container, "active:bg-") ?? resting;
        return [resting, pressed].map((fill) => ({ label, ink, fill }));
      });

      expect(controls).toHaveLength(4);
      expect(pairsBelowAA(controls)).toEqual([]);
    });

    it("names each control with its visible label, so voice control finds it", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));

      for (const visible of ["Voltar", RETRY]) {
        const control = screen
          .getAllByRole("button")
          .find((button) => within(button).queryByText(visible));
        expect(control).toBeDefined();
        expect(control!.props.accessibilityLabel).toContain(visible);
      }
      expect(
        screen.getByRole("button", { name: RETRY }).props.accessibilityHint,
      ).toBe(RETRY_HINT);
    });

    it("draws the counts and the calculation dates with tabular figures", async () => {
      await renderList({});
      const counts = await screen.findByText("3 alto · 2 médio");
      const dates = screen.getAllByText("calculado em 23/11/2026");

      for (const text of [counts, ...dates]) {
        expect(StyleSheet.flatten(text.props.style)?.fontVariant).toContain(
          "tabular-nums",
        );
      }
      expect(dates).toHaveLength(5);
    });

    it("offers no actions beyond going back on a loaded list", async () => {
      await renderList({});
      await screen.findByText("Construtora Exemplo");

      const buttons = screen.getAllByRole("button");
      expect(buttons).toHaveLength(1);
      expect(buttons[0]).toHaveAccessibleName(BACK);
    });
  });
});
