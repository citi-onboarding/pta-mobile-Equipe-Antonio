import { AccessibilityInfo } from "react-native";

import { manualAsync } from "@test/mocks/manual-async";
import { act, fireEvent, renderWithProviders, screen } from "@test/render";
import { setConnection } from "@test/mocks/connection";

import { NoticesScreen } from "../components/notices-screen";
import type { NoticeKind, NoticesReading } from "../types";

const notice = (kind: NoticeKind, suffix: string) => ({
  kind,
  title: `Aviso ${suffix}`,
  detail: `Detalhe ${suffix}`,
  referenceDate: "2026-12-20",
});

const reading = (
  notices: NoticesReading["notices"],
  overrides: Partial<NoticesReading> = {},
): NoticesReading => ({
  notices,
  rejected: 0,
  isSample: false,
  fetchedAt: new Date(2026, 11, 8, 9, 10),
  ...overrides,
});

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 8, 9, 10) });
  setConnection(true);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("NoticesScreen loading state", () => {
  it("shows and announces the accessible loading state", async () => {
    setConnection(true);
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const { fn: source } = manualAsync<NoticesReading>();

    await renderWithProviders(
      <NoticesScreen source={source} onBack={jest.fn()} />,
    );

    expect(screen.getByRole("header", { name: "Avisos" })).toBeOnTheScreen();
    expect(screen.getByLabelText("Carregando avisos…")).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith("Carregando avisos…");
  });

  it("shows server titles and details in order with the read time", async () => {
    setConnection(true);
    const reading: NoticesReading = {
      notices: [
        {
          kind: "contract_notice",
          title: "Prazo de aviso de contrato",
          detail: "Contrato DEMO-031 de Obras Exemplo: avisar até 20/12/2026.",
          referenceDate: "2026-12-20",
        },
        {
          kind: "order_waiting_finance",
          title: "Pedido aguardando o financeiro",
          detail:
            "Pedido de R$ 18.400,00 de Comercial Exemplo, vendedor Vendedor Exemplo, aguarda o financeiro desde 03/12/2026.",
          referenceDate: "2026-12-03",
        },
      ],
      rejected: 0,
      isSample: false,
      fetchedAt: new Date(2026, 11, 8, 9, 10),
    };

    await renderWithProviders(
      <NoticesScreen source={async () => reading} onBack={jest.fn()} />,
    );
    await act(async () => {});

    expect(screen.getByText(reading.notices[0].title)).toBeOnTheScreen();
    expect(screen.getByText(reading.notices[0].detail)).toBeOnTheScreen();
    expect(screen.getByText(reading.notices[1].title)).toBeOnTheScreen();
    expect(screen.getByText(reading.notices[1].detail)).toBeOnTheScreen();
    expect(screen.getByText("atualizado às 09:10")).toBeOnTheScreen();
  });

  it("explains and announces that a connection is required while offline", async () => {
    setConnection(false);
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const { fn: source } = manualAsync<NoticesReading>();

    await renderWithProviders(
      <NoticesScreen source={source} onBack={jest.fn()} />,
    );

    expect(
      screen.getByRole("alert", { name: "Conecte-se para ver os avisos" }),
    ).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith("Conecte-se para ver os avisos");
    expect(source).not.toHaveBeenCalled();
    expect(screen.queryByText("atualizado às 09:10")).toBeNull();
  });

  it("hides a loaded list and its time when the connection drops", async () => {
    setConnection(true);
    const result = reading([notice("contract_notice", "carregado")]);
    const source = jest.fn(async () => result);
    const view = await renderWithProviders(
      <NoticesScreen source={source} onBack={jest.fn()} />,
    );
    expect(screen.getByText("Aviso carregado")).toBeOnTheScreen();
    expect(screen.getByText("atualizado às 09:10")).toBeOnTheScreen();

    await act(async () => {
      setConnection(false);
      await view.rerender(<NoticesScreen source={source} onBack={jest.fn()} />);
    });

    expect(
      screen.getByRole("alert", { name: "Conecte-se para ver os avisos" }),
    ).toBeOnTheScreen();
    expect(screen.queryByText("Aviso carregado")).toBeNull();
    expect(screen.queryByText("Detalhe carregado")).toBeNull();
    expect(screen.queryByText("atualizado às 09:10")).toBeNull();
  });

  it("shows a plain error and retries the read when requested", async () => {
    const { fn: source, call } = manualAsync<NoticesReading>();
    await renderWithProviders(
      <NoticesScreen source={source} onBack={jest.fn()} />,
    );

    await act(async () =>
      call(0).reject(new Error("HTTP 500 at /api/v1/notices")),
    );

    expect(
      screen.getByRole("alert", {
        name: "Não foi possível carregar os avisos.",
      }),
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    expect(source).toHaveBeenCalledTimes(2);
  });

  it("announces loading again on retry and announces the successful count", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const { fn: source, call } = manualAsync<NoticesReading>();
    await renderWithProviders(
      <NoticesScreen source={source} onBack={jest.fn()} />,
    );

    expect(
      announce.mock.calls.filter(
        ([message]) => message === "Carregando avisos…",
      ),
    ).toHaveLength(1);
    await act(async () => call(0).reject(new Error("Request failed")));
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(source).toHaveBeenCalledTimes(2);
    expect(
      announce.mock.calls.filter(
        ([message]) => message === "Carregando avisos…",
      ),
    ).toHaveLength(2);

    const result = reading([notice("contract_notice", "retry")]);
    await act(async () => call(1).resolve(result));

    expect(screen.getByText("Aviso retry")).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith("1 aviso");
    expect(
      announce.mock.calls.filter(([message]) => message === "1 aviso"),
    ).toHaveLength(1);
  });

  it("shows an empty message together with the read time", async () => {
    await renderWithProviders(
      <NoticesScreen source={async () => reading([])} onBack={jest.fn()} />,
    );

    expect(screen.getByText("Nenhum aviso agora")).toBeOnTheScreen();
    expect(screen.getByText("atualizado às 09:10")).toBeOnTheScreen();
  });

  it("marks sample notices visibly", async () => {
    const samples = [
      notice("contract_notice", "1"),
      notice("order_waiting_finance", "2"),
    ];
    await renderWithProviders(
      <NoticesScreen
        source={async () => reading(samples, { isSample: true })}
        onBack={jest.fn()}
      />,
    );

    expect(screen.getByText("dados de exemplo")).toBeOnTheScreen();
  });

  it.each([
    [1, "1 aviso com problema não aparece"],
    [3, "3 avisos com problema não aparecem"],
  ])("reports %i rejected notices", async (rejected, message) => {
    await renderWithProviders(
      <NoticesScreen
        source={async () =>
          reading([notice("contract_notice", "1")], { rejected })
        }
        onBack={jest.fn()}
      />,
    );

    expect(screen.getByText(message)).toBeOnTheScreen();
  });

  it("announces the notice count when the initial read succeeds", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const { fn: source, call } = manualAsync<NoticesReading>();
    await renderWithProviders(
      <NoticesScreen source={source} onBack={jest.fn()} />,
    );
    const result = reading([
      notice("contract_notice", "1"),
      notice("order_waiting_finance", "2"),
    ]);

    await act(async () => call(0).resolve(result));

    expect(announce).toHaveBeenCalledWith("2 avisos");
  });

  it("exposes each notice as one item and pairs status with an icon", async () => {
    const overdue = notice("contract_notice_overdue", "vencido");
    const upcoming = notice("contract_notice", "prazo");
    await renderWithProviders(
      <NoticesScreen
        source={async () => reading([overdue, upcoming])}
        onBack={jest.fn()}
      />,
    );

    expect(
      screen.getByLabelText(`${overdue.title}, ${overdue.detail}`),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText(`${upcoming.title}, ${upcoming.detail}`),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("status-chip-icon-bad", {
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("status-chip-icon-warn", {
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();
  });
});
