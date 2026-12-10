import type { ComponentProps } from "react";
import * as SecureStore from "expo-secure-store";
import { AccessibilityInfo, StyleSheet } from "react-native";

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

import { env } from "@/config/env";
import type { ThemeScheme } from "@/styles/theme";
import { colors } from "@/styles/tokens";

import { ChurnRiskScreen } from "../index";
import { parseChurnRiskRecords } from "../schemas";
import { churnRiskSource, sampleChurnRiskSource } from "../source";
import type {
  ChurnRiskReading,
  ChurnRiskRecord,
  ChurnRiskSource,
  RiskBand,
} from "../types";

const FIRST_ROW_SPOKEN =
  "Comercial Sobral S.A., carteira de Rodrigo Albuquerque, risco Alto, há 68 dias sem comprar; costumava a cada 8, calculado em 07/12/2026";
const LOADING = "Carregando clientes em risco…";
const EMPTY = "Nenhum cliente em risco agora";
const ERROR = "Não foi possível carregar os clientes em risco.";
const RETRY = "Tentar novamente";
const RETRY_HINT = "Carrega a lista de clientes em risco outra vez";
const BACK = "Voltar ao Painel";
const SAMPLE_NOTICE = "dados de exemplo";
const OFFLINE_NOTICE = "Conecte-se para ver os clientes em risco";
const SCHEMES = ["light", "dark"] as const;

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

function renderList(
  props: Partial<ComponentProps<typeof ChurnRiskScreen>>,
  scheme?: ThemeScheme,
) {
  return renderWithProviders(
    <ChurnRiskScreen onBack={jest.fn()} {...props} />,
    { scheme },
  );
}

/** Renders the list with a source the test settles by hand. */
async function renderWithManualSource(scheme?: ThemeScheme) {
  const { fn: source, call } = manualAsync<ChurnRiskReading>();
  await renderList({ source }, scheme);
  const settle = async (index: number, outcome: ChurnRiskReading | Error) => {
    await act(async () => {
      if (outcome instanceof Error) call(index).reject(outcome);
      else call(index).resolve(outcome);
    });
  };
  return { source, settle };
}

async function renderSampleList(scheme?: ThemeScheme) {
  await renderList({ source: sampleChurnRiskSource }, scheme);
}

const rows = () => screen.queryAllByTestId("churn-risk-row");

/** A source that checks raw records the way every source must. */
const checkedSource =
  (raw: unknown[]): ChurnRiskSource =>
  async () => ({ ...parseChurnRiskRecords(raw), isSample: false });

/** A record of customer `id` with one field changed or removed. */
function broken(
  id: string,
  edit: (value: Record<string, unknown>) => void,
): unknown {
  const value = structuredClone(record(id, "high")) as unknown as Record<
    string,
    unknown
  >;
  edit(value);
  return value;
}

const PROBLEM_NOTICE = /registros? com problema/;

describe("ChurnRiskScreen", () => {
  describe("sample list", () => {
    it("marks the list as sample data", async () => {
      await renderSampleList();

      expect(await screen.findByText(SAMPLE_NOTICE)).toBeOnTheScreen();
    });

    it("shows Comercial Sobral S.A., Carteira de Rodrigo Albuquerque, Alto and the reason on the first row", async () => {
      await renderSampleList();
      await screen.findByText("Comercial Sobral S.A.");

      const first = within(rows()[0]!);
      expect(first.getByText("Comercial Sobral S.A.")).toBeOnTheScreen();
      expect(
        first.getByText("Carteira de Rodrigo Albuquerque"),
      ).toBeOnTheScreen();
      expect(first.getByText("Risco alto")).toBeOnTheScreen();
      expect(
        first.getByText("há 68 dias sem comprar; costumava a cada 8"),
      ).toBeOnTheScreen();
    });

    it("gives every row a reason, a labeled badge and the calculation date", async () => {
      await renderSampleList();
      await screen.findByText("Comercial Sobral S.A.");

      expect(rows()).toHaveLength(14);
      for (const row of rows()) {
        const inRow = within(row);
        expect(inRow.getByTestId("risk-band-badge")).toHaveTextContent(
          /^Risco (alto|médio)$/,
        );
        expect(inRow.getByText("calculado em 07/12/2026")).toBeOnTheScreen();
        expect(inRow.getByTestId("churn-risk-reason")).toHaveTextContent(/\S/);
      }
    });

    it("counts three high and two medium customers", async () => {
      await renderSampleList();

      expect(await screen.findByText("8 alto · 6 médio")).toBeOnTheScreen();
      expect(rows()).toHaveLength(14);
    });

    it("shows the calculation date, not the moment the list is opened", async () => {
      jest.useFakeTimers({ now: new Date(2026, 10, 24, 21, 37) });
      try {
        await renderSampleList();
        await screen.findByText("Comercial Sobral S.A.");

        expect(screen.getAllByText("calculado em 07/12/2026")).toHaveLength(14);
        expect(screen.queryByText(/24\/11\/2026/)).not.toBeOnTheScreen();
        expect(screen.queryByText(/atualizado às/)).not.toBeOnTheScreen();
      } finally {
        jest.useRealTimers();
      }
    });

    it("reads the samples while the phone is offline", async () => {
      setConnection(false);
      const configuredApi = jest.replaceProperty(
        env,
        "hasConfiguredApi",
        false,
      );

      try {
        await renderList({ source: churnRiskSource });

        expect(
          await screen.findByText("Comercial Sobral S.A."),
        ).toBeOnTheScreen();
      } finally {
        configuredApi.restore();
      }
    });
  });

  describe("portal summary", () => {
    it.each([
      ["days_rule", "Nota provisória: dias sem comprar"],
      ["model", null],
    ] as const)("shows the calculation date for %s", async (source, notice) => {
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [record("c", "high")],
        rejected: 0,
        isSample: false,
        summary: {
          source,
          scoredOn: "2026-12-07",
          counts: { high: 9, medium: 14 },
        },
      });

      expect(screen.getByText("9 alto · 14 médio")).toBeOnTheScreen();
      expect(screen.getByText("calculado em 07/12/2026")).toBeOnTheScreen();
      if (notice) expect(screen.getByText(notice)).toBeOnTheScreen();
      else
        expect(
          screen.queryByText("Nota provisória: dias sem comprar"),
        ).not.toBeOnTheScreen();
    });
  });

  describe("offline portal list", () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it("announces the connection requirement and hides all list data", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(false);
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      const { source } = await renderWithManualSource();

      expect(screen.getByRole("alert")).toHaveTextContent(OFFLINE_NOTICE);
      expect(announce).toHaveBeenCalledWith(OFFLINE_NOTICE);
      expect(source).not.toHaveBeenCalled();
      expect(screen.queryByText(/alto · .*médio/)).not.toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
      expect(screen.queryByText(EMPTY)).not.toBeOnTheScreen();
    });
  });

  describe("risk band badge", () => {
    it.each(SCHEMES)(
      "draws both bands with their own status tokens and names in %s appearance",
      async (scheme) => {
        const { settle } = await renderWithManualSource(scheme);
        await settle(0, {
          records: [record("h", "high"), record("m", "medium")],
          rejected: 0,
          isSample: false,
        });

        for (const [id, name, tone] of [
          ["h", "Risco alto", "bad"],
          ["m", "Risco médio", "warn"],
        ] as const) {
          const row = screen.getByLabelText(new RegExp(`^Cliente ${id},`));
          const badge = within(row).getByTestId("risk-band-badge");
          const label = within(badge).getByText(name);
          expect(badge.props.className.split(/\s+/)).toContain(`bg-${tone}-bg`);
          expect(label.props.className.split(/\s+/)).toContain(`text-${tone}`);
          expect(
            `${badge.props.className} ${label.props.className}`,
          ).not.toContain("azul");
          expect(classColor(badge.props.className, "bg-", scheme)).toBe(
            tokenColor(`${tone}-bg`, scheme),
          );
          expect(classColor(label.props.className, "text-", scheme)).toBe(
            tokenColor(tone, scheme),
          );
        }
      },
    );

    it.each(SCHEMES)(
      "takes both badge colors from the tokens, with WCAG AA contrast in %s",
      (scheme) => {
        for (const tone of ["bad", "warn"]) {
          const soft = tokenColor(`${tone}-bg`, scheme);
          const strong = tokenColor(tone, scheme);

          expect(soft).toMatch(/^#[0-9A-F]{6}$/i);
          expect(strong).toMatch(/^#[0-9A-F]{6}$/i);
          expect(contrast(soft!, strong!)).toBeGreaterThanOrEqual(AA_TEXT);
        }
        expect(tokenColor("bad-bg", scheme)).not.toBe(
          tokenColor("warn-bg", scheme),
        );
      },
    );

    it.each([
      ["high", "Risco alto", "triangle", "bad", "warn"],
      ["medium", "Risco médio", "circle", "warn", "bad"],
    ] as const)(
      "draws the %s band, %s, with an alert %s icon in its token color",
      async (band, name, _shape, tone, otherTone) => {
        const { settle } = await renderWithManualSource();
        await settle(0, {
          records: [record("c", band)],
          rejected: 0,
          isSample: false,
        });

        const badge = screen.getByTestId("risk-band-badge");
        const icon = within(badge).getByTestId(`status-chip-icon-${tone}`, {
          includeHiddenElements: true,
        });
        expect(icon.props.color).toBe(tokenColor(tone));
        expect(
          within(badge).queryByTestId(`status-chip-icon-${otherTone}`, {
            includeHiddenElements: true,
          }),
        ).not.toBeOnTheScreen();
        expect(within(badge).getByText(name)).toBeOnTheScreen();
      },
    );

    it("hides the band icon from screen readers, which hear the band name", async () => {
      await renderSampleList();
      const firstRow = (await screen.findAllByTestId("churn-risk-row"))[0]!;

      const icon = within(firstRow).getByTestId("status-chip-icon-bad", {
        includeHiddenElements: true,
      });
      expect(isHiddenFromAccessibility(icon)).toBe(true);
      expect(firstRow).toHaveAccessibleName(FIRST_ROW_SPOKEN);
    });
  });

  describe("seller label", () => {
    it("labels the seller of every row as the owner of the portfolio", async () => {
      await renderSampleList();
      await screen.findByText("Comercial Sobral S.A.");

      // The list order: the eight high-risk customers, then the six medium ones.
      const sellers = [
        "Rodrigo Albuquerque",
        "Rodrigo Albuquerque",
        "Marcos Viana",
        "Juliana Freitas",
        "Patrícia Lins",
        "Carla Menezes",
        "Marcos Viana",
        "Patrícia Lins",
        "Rodrigo Albuquerque",
        "Juliana Freitas",
        "Carla Menezes",
        "Rodrigo Albuquerque",
        "Marcos Viana",
        "Juliana Freitas",
      ];
      expect(rows()).toHaveLength(sellers.length);
      rows().forEach((row, index) => {
        expect(
          within(row).getByText(`Carteira de ${sellers[index]}`),
        ).toBeOnTheScreen();
      });
    });
  });

  describe("a source that skips the record check", () => {
    // A source must build its reading with parseChurnRiskRecords. For one that
    // does not, only the date is guarded (design D4 of
    // churn-risk-record-validation): a bad date fails the read.
    it("shows the error and the retry instead of a date it cannot print", async () => {
      const { settle } = await renderWithManualSource();

      await settle(0, {
        records: [
          { ...record("c", "high"), calculatedOn: "2026-11-23T00:00:00Z" },
        ],
        rejected: 0,
        isSample: false,
      });

      expect(screen.getByText(ERROR)).toBeOnTheScreen();
      expect(screen.getByRole("button", { name: RETRY })).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
    });
  });

  describe("sample data notice", () => {
    it("uses the caution tone and icon for sample data", async () => {
      await renderSampleList();

      const notice = await screen.findByText(SAMPLE_NOTICE);
      expect(notice.props.className.split(/\s+/)).toContain("text-warn");
      expect(
        within(notice.parent!).getByTestId("status-chip-icon-warn", {
          includeHiddenElements: true,
        }),
      ).toBeOnTheScreen();
    });

    it("is absent when the records are not sample data", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [record("c", "high")],
        rejected: 0,
        isSample: false,
      });

      expect(screen.getByText("Cliente c")).toBeOnTheScreen();
      expect(screen.queryByText(SAMPLE_NOTICE)).not.toBeOnTheScreen();
    });

    it("stays next to the empty message for an empty sample", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [record("c", "low")],
        rejected: 0,
        isSample: true,
      });

      expect(screen.getByText(EMPTY)).toBeOnTheScreen();
      expect(screen.getByText(SAMPLE_NOTICE)).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
    });
  });

  describe("read states", () => {
    it.each(SCHEMES)(
      "colors the loading indicator with the theme accent in %s appearance",
      async (scheme) => {
        await renderWithManualSource(scheme);

        expect(screen.getByLabelText(LOADING).props.color).toBe(
          colors[scheme].azul,
        );
      },
    );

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
      await settle(0, { records: [], rejected: 0, isSample: false });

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

    it("uses the caution surface, text and icon for a read error", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));

      const alert = screen.getByRole("alert");
      expect(alert.props.className.split(/\s+/)).toContain("bg-warn-bg");
      expect(
        within(alert).getByText(ERROR).props.className.split(/\s+/),
      ).toContain("text-warn");
      expect(
        within(alert).getByTestId("status-chip-icon-warn", {
          includeHiddenElements: true,
        }),
      ).toBeOnTheScreen();
    });

    it("loads again on retry and replaces the error with the list", async () => {
      const { source, settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));

      await fireEvent.press(screen.getByRole("button", { name: RETRY }));

      expect(source).toHaveBeenCalledTimes(2);
      expect(screen.getByLabelText(LOADING)).toBeOnTheScreen();
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();

      await settle(1, {
        records: [record("c", "high")],
        rejected: 0,
        isSample: false,
      });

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
    it("uses the v2 page, title and shared record cards", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [record("c", "high")],
        rejected: 0,
        isSample: false,
      });

      expect(
        screen.getByTestId("page-background").props.className.split(/\s+/),
      ).toContain("bg-surface");
      expect(
        screen
          .getByRole("header", { name: "Clientes em risco" })
          .props.className.split(/\s+/),
      ).toEqual(
        expect.arrayContaining(["font-display", "text-2xl", "text-ink"]),
      );
      expect(
        screen.getByTestId("churn-risk-row").props.className.split(/\s+/),
      ).toEqual(
        expect.arrayContaining([
          "rounded-lg",
          "border",
          "border-line",
          "bg-surface-raised",
          "p-6",
        ]),
      );
    });

    it("draws the customer name in the primary ink at body size, not as a label", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [record("c", "high")],
        rejected: 0,
        isSample: false,
      });

      const name = within(screen.getByTestId("churn-risk-row"))
        .getByText("Cliente c")
        .props.className.split(/\s+/);
      expect(name).toEqual(
        expect.arrayContaining([
          "font-display-semibold",
          "text-base",
          "text-ink",
        ]),
      );
      expect(name).not.toContain("text-ink-muted");
      expect(name).not.toContain("text-[13px]");
    });

    it("reads each row as one sentence", async () => {
      await renderSampleList();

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
      await renderSampleList();

      expect(
        screen.getByRole("header", { name: "Clientes em risco" }),
      ).toBeOnTheScreen();
    });

    it("keeps the content clear of the system bars", async () => {
      await renderSampleList();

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
        rejected: 0,
        isSample: false,
      });

      expect(longReason.length).toBeGreaterThanOrEqual(120);
      expect(screen.getByText(longReason).props.numberOfLines).toBeUndefined();
    });

    it("keeps a long seller name and reason untruncated in the same card", async () => {
      const seller = "Maria Eduarda Gonçalves Albuquerque de Vasconcelos";
      const reason =
        "Comprou menos e espaçou os pedidos nos últimos meses, depois de anos fazendo pedidos mensais em todas as linhas de produto.";
      const customer = record("c", "high", reason);
      const { settle } = await renderWithManualSource();
      await settle(0, {
        records: [
          { ...customer, seller: { ...customer.seller, name: seller } },
        ],
        rejected: 0,
        isSample: false,
      });

      expect(reason.length).toBeGreaterThanOrEqual(120);
      const row = within(screen.getByTestId("churn-risk-row"));
      expect(row.getByText(reason).props.numberOfLines).toBeUndefined();
      expect(
        row.getByText(`Carteira de ${seller}`).props.numberOfLines,
      ).toBeUndefined();
    });

    it.each(SCHEMES)(
      "keeps the back and retry labels at WCAG AA contrast on the list, at rest and pressed in %s",
      async (scheme) => {
        const { settle } = await renderWithManualSource(scheme);
        await settle(0, new Error("offline"));
        const screenFill = classColor(
          screen.getByTestId("page-background").props.className,
          "bg-",
          scheme,
        )!;

        const controls = [
          { name: BACK, label: "Painel" },
          { name: RETRY, label: RETRY },
        ].flatMap(({ name, label }) => {
          const container = screen.getByRole("button", { name }).props
            .className;
          const ink = classColor(
            screen.getByText(label).props.className,
            "text-",
            scheme,
          )!;
          const resting = classColor(container, "bg-", scheme) ?? screenFill;
          const pressed =
            classColor(container, "active:bg-", scheme) ?? resting;
          return [resting, pressed].map((fill) => ({ label, ink, fill }));
        });

        expect(controls).toHaveLength(4);
        expect(pairsBelowAA(controls)).toEqual([]);
      },
    );

    it("names each control with its visible label, so voice control finds it", async () => {
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("offline"));

      for (const visible of ["Painel", RETRY]) {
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
      await renderSampleList();
      const counts = await screen.findByText("8 alto · 6 médio");
      const dates = screen.getAllByText("calculado em 07/12/2026");

      for (const text of [counts, ...dates]) {
        expect(StyleSheet.flatten(text.props.style)?.fontVariant).toContain(
          "tabular-nums",
        );
      }
      expect(dates).toHaveLength(14);
    });

    it("offers no actions beyond going back on a loaded list", async () => {
      await renderSampleList();
      await screen.findByText("Comercial Sobral S.A.");

      const buttons = screen.getAllByRole("button");
      expect(buttons).toHaveLength(1);
      expect(buttons[0]).toHaveAccessibleName(BACK);
    });
  });

  describe("records with a problem", () => {
    it("leaves out a record without a seller, says so, and does not break", async () => {
      await renderList({
        source: checkedSource([
          record("a", "high"),
          broken("bad", (v) => delete v.seller),
          record("b", "high"),
        ]),
      });

      expect(await screen.findByText("2 alto · 0 médio")).toBeOnTheScreen();
      expect(
        screen.getByText("1 registro com problema não aparece"),
      ).toBeOnTheScreen();
      expect(rows()).toHaveLength(2);
      expect(screen.getByText("Cliente a")).toBeOnTheScreen();
      expect(screen.getByText("Cliente b")).toBeOnTheScreen();
      expect(screen.queryByText("Cliente bad")).not.toBeOnTheScreen();
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();
    });

    it("counts unknown and upper-case bands in the plural notice", async () => {
      await renderList({
        source: checkedSource([
          record("a", "high"),
          broken("x", (v) => (v.band = "critical")),
          broken("y", (v) => (v.band = "HIGH")),
        ]),
      });

      expect(
        await screen.findByText("2 registros com problema não aparecem"),
      ).toBeOnTheScreen();
      expect(screen.getByText("1 alto · 0 médio")).toBeOnTheScreen();
      expect(rows()).toHaveLength(1);
    });

    it("shows no notice when every record passes the check", async () => {
      await renderList({
        source: checkedSource([record("a", "high"), record("b", "medium")]),
      });

      expect(await screen.findByText("1 alto · 1 médio")).toBeOnTheScreen();
      expect(screen.queryByText(PROBLEM_NOTICE)).not.toBeOnTheScreen();
    });

    it("shows no notice on the sample list", async () => {
      await renderSampleList();

      expect(await screen.findByText("8 alto · 6 médio")).toBeOnTheScreen();
      expect(screen.queryByText(PROBLEM_NOTICE)).not.toBeOnTheScreen();
    });

    it("shows the empty message and the notice when every record is left out", async () => {
      await renderList({
        source: checkedSource([
          broken("x", (v) => (v.reason = "")),
          broken("y", (v) => (v.calculatedOn = "2026-02-30")),
        ]),
      });

      expect(await screen.findByText(EMPTY)).toBeOnTheScreen();
      expect(
        screen.getByText("2 registros com problema não aparecem"),
      ).toBeOnTheScreen();
      expect(rows()).toHaveLength(0);
    });

    it("leaves out a listed customer with a date that does not exist, without an error", async () => {
      await renderList({
        source: checkedSource([
          broken("x", (v) => (v.calculatedOn = "2026-02-30")),
          record("a", "high"),
        ]),
      });

      expect(
        await screen.findByText("1 registro com problema não aparece"),
      ).toBeOnTheScreen();
      expect(screen.getByText("Cliente a")).toBeOnTheScreen();
      expect(rows()).toHaveLength(1);
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();
    });

    it("counts bad dates of records it would not list, without an error", async () => {
      await renderList({
        source: checkedSource([
          record("h", "high"),
          { ...record("l", "low"), calculatedOn: "07/12/2026" },
          broken("i", (v) => {
            (v.customer as Record<string, unknown>).isActive = false;
            v.calculatedOn = "07/12/2026";
          }),
        ]),
      });

      expect(
        await screen.findByText("2 registros com problema não aparecem"),
      ).toBeOnTheScreen();
      expect(rows()).toHaveLength(1);
      expect(screen.queryByText(ERROR)).not.toBeOnTheScreen();
    });

    it("draws the notice in the caution tone with its icon", async () => {
      await renderList({
        source: checkedSource([
          record("a", "high"),
          broken("x", (v) => delete v.seller),
        ]),
      });

      const notice = await screen.findByText(
        "1 registro com problema não aparece",
      );
      expect(notice.props.className.split(/\s+/)).toContain("text-warn");
      expect(
        within(notice.parent!).getByTestId("status-chip-icon-warn", {
          includeHiddenElements: true,
        }),
      ).toBeOnTheScreen();
    });

    it("shows no notice while the read is pending or after it failed", async () => {
      const { settle } = await renderWithManualSource();
      expect(screen.queryByText(PROBLEM_NOTICE)).not.toBeOnTheScreen();

      await settle(0, new Error("HTTP 500"));

      expect(screen.getByText(ERROR)).toBeOnTheScreen();
      expect(screen.queryByText(PROBLEM_NOTICE)).not.toBeOnTheScreen();
    });

    it("stores nothing on the device while it reads and checks the records", async () => {
      await renderList({
        source: checkedSource([
          record("a", "high"),
          broken("x", (v) => delete v.seller),
        ]),
      });
      await screen.findByText("1 registro com problema não aparece");

      expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    });
  });

  describe("long lists", () => {
    it("counts sixty customers but draws their rows as they are needed", async () => {
      const sixty = Array.from({ length: 60 }, (_, index) =>
        record(`c${index + 1}`, "high"),
      );
      await renderList({ source: checkedSource(sixty) });

      expect(await screen.findByText("60 alto · 0 médio")).toBeOnTheScreen();
      // Let every batch the list schedules on its own finish first.
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
      });
      expect(rows().length).toBeGreaterThan(0);
      expect(rows().length).toBeLessThan(60);
      expect(screen.getByText("Cliente c1")).toBeOnTheScreen();
    });
  });

  describe("loading announcement", () => {
    it("announces the loading state once when the list opens, and not again on success", async () => {
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      const { settle } = await renderWithManualSource();

      expect(announce.mock.calls).toEqual([[LOADING]]);

      await settle(0, {
        records: [record("c", "high")],
        rejected: 0,
        isSample: false,
      });

      expect(announce.mock.calls).toEqual([[LOADING]]);
    });

    it("announces the loading state again when the manager retries", async () => {
      const announce = jest.spyOn(
        AccessibilityInfo,
        "announceForAccessibility",
      );
      const { settle } = await renderWithManualSource();
      await settle(0, new Error("HTTP 500"));
      const beforeRetry = announce.mock.calls.filter(
        ([text]) => text === LOADING,
      ).length;

      await fireEvent.press(screen.getByRole("button", { name: RETRY }));

      expect(
        announce.mock.calls.filter(([text]) => text === LOADING),
      ).toHaveLength(beforeRetry + 1);
      expect(beforeRetry).toBe(1);
    });
  });
});
