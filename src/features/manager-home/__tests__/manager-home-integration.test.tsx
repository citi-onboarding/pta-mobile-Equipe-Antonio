import { bindHttpSession } from "@/services/http";
import { trackAppState } from "@test/mocks/app-state";
import { setConnection } from "@test/mocks/connection";
import { queueChurnRiskResponse } from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { manualAsync } from "@test/mocks/manual-async";
import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
  within,
} from "@test/render";

import { ManagerHome } from "../index";

const fetchMock = mockFetch();
let unbind: (() => void) | undefined;

beforeEach(() => {
  unbind = bindHttpSession("manager-token", jest.fn());
});
afterEach(() => unbind?.());

it("connects the manager home to real portal values including risk", async () => {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      week: { start: "2026-11-23", end: "2026-11-29" },
      previousWeek: { start: "2026-11-16", end: "2026-11-22" },
      totalCents: 18450000,
      previousTotalCents: 16113537,
      bySeller: [],
      byState: [],
    }),
  );
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      asOf: "2026-11-30",
      customers: [
        {
          customerCode: "C1",
          companyName: "Company One",
          seller: "Helena",
          state: "PE",
          overdueCents: 10000,
          maxDaysOverdue: 5,
          receivables: [],
        },
      ],
    }),
  );
  queueChurnRiskResponse(fetchMock);

  await renderWithProviders(<ManagerHome />);
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  expect(
    within(screen.getByTestId("card-late")).getByText("1 cliente"),
  ).toBeOnTheScreen();
  expect(screen.queryByText("dados de exemplo")).toBeNull();
  expect(
    within(screen.getByTestId("card-risk")).getByText("9 alto · 14 médio"),
  ).toBeOnTheScreen();
});

it("shows a negative overdue total from the ERP instead of failing", async () => {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      week: { start: "2026-11-23", end: "2026-11-29" },
      previousWeek: { start: "2026-11-16", end: "2026-11-22" },
      totalCents: 18450000,
      previousTotalCents: 16113537,
      bySeller: [],
      byState: [],
    }),
  );
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      asOf: "2026-11-30",
      customers: [
        {
          customerCode: "C1",
          companyName: "Company One",
          seller: "Helena",
          state: "PE",
          overdueCents: -5000,
          maxDaysOverdue: 5,
          receivables: [
            {
              number: 100,
              amountCents: -5000,
              dueOn: "2026-11-25",
              daysOverdue: 5,
            },
          ],
        },
      ],
    }),
  );
  queueChurnRiskResponse(fetchMock);

  await renderWithProviders(<ManagerHome />);
  const late = within(await screen.findByTestId("card-late"));
  expect(late.getByText("1 cliente")).toBeOnTheScreen();
  expect(late.getByText("-R$ 50,00 vencidos")).toBeOnTheScreen();
  expect(
    screen.queryByText("Não foi possível carregar os números"),
  ).not.toBeOnTheScreen();
});

it("pulls both portal readings again and updates values and update time", async () => {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      week: { start: "2026-11-23", end: "2026-11-29" },
      previousWeek: { start: "2026-11-16", end: "2026-11-22" },
      totalCents: 1000000,
      previousTotalCents: 800000,
      bySeller: [],
      byState: [],
    }),
  );
  fetchMock.mockResolvedValueOnce(
    jsonResponse({ asOf: "2026-11-30", customers: [] }),
  );
  queueChurnRiskResponse(fetchMock);
  await renderWithProviders(<ManagerHome />);
  expect(await screen.findByText("R$ 10.000,00")).toBeOnTheScreen();
  const before = screen.getByText(/^atualizado /).props.children;

  jest.useFakeTimers({ now: new Date("2026-12-04T16:00:00.000Z") });
  try {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        week: { start: "2026-11-23", end: "2026-11-29" },
        previousWeek: { start: "2026-11-16", end: "2026-11-22" },
        totalCents: 2000000,
        previousTotalCents: 1000000,
        bySeller: [],
        byState: [],
      }),
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ asOf: "2026-12-03", customers: [] }),
    );
    queueChurnRiskResponse(fetchMock);
    const refreshControl =
      screen.getByTestId("manager-home").props.refreshControl;
    await act(async () => refreshControl.props.onRefresh());
    expect(fetchMock).toHaveBeenCalledTimes(8);
    expect(screen.getByText("R$ 20.000,00")).toBeOnTheScreen();
    expect(screen.getByText(/^atualizado /).props.children).not.toEqual(before);
  } finally {
    jest.useRealTimers();
  }
});

describe("return to the app", () => {
  const weekly = (totalCents: number) => ({
    week: { start: "2026-11-23", end: "2026-11-29" },
    previousWeek: { start: "2026-11-16", end: "2026-11-22" },
    totalCents,
    previousTotalCents: 800000,
    bySeller: [],
    byState: [],
  });
  const noOverdue = { asOf: "2026-11-30", customers: [] };

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  /** Opens the home at `openedAt` (local time) with a complete first pair. */
  async function openHomeAt(openedAt: Date) {
    jest.useFakeTimers({ now: openedAt });
    const appState = trackAppState();
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(1000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(noOverdue));
    queueChurnRiskResponse(fetchMock);
    const view = await renderWithProviders(<ManagerHome />);
    expect(await screen.findByText("R$ 10.000,00")).toBeOnTheScreen();
    const returnToApp = () =>
      act(async () => {
        appState.emit("background");
        appState.emit("active");
      });
    return { ...view, returnToApp };
  }

  it("dates yesterday's numbers while it reads them again, then shows the new time", async () => {
    const { returnToApp } = await openHomeAt(new Date(2026, 10, 23, 23, 50));
    expect(screen.getByText("atualizado às 23:50")).toBeOnTheScreen();
    jest.setSystemTime(new Date(2026, 10, 24, 9, 0));
    const response = manualAsync<ReturnType<typeof jsonResponse>>();
    fetchMock.mockImplementationOnce(response.fn);
    fetchMock.mockImplementationOnce(response.fn);
    fetchMock.mockImplementationOnce(response.fn);

    await returnToApp();

    expect(fetchMock).toHaveBeenCalledTimes(8);
    expect(screen.getByText("atualizado em 23/11 às 23:50")).toBeOnTheScreen();
    expect(screen.getByText("R$ 10.000,00")).toBeOnTheScreen();

    await act(async () => {
      response.call(0).resolve(jsonResponse(weekly(2000000)));
      response.call(1).resolve(jsonResponse(noOverdue));
      response.call(2).resolve(
        jsonResponse({
          asOf: "2026-12-07",
          source: "days_rule",
          scoredOn: "2026-12-07",
          counts: { high: 9, medium: 14 },
          customers: [],
        }),
      );
    });

    expect(screen.getByText("R$ 20.000,00")).toBeOnTheScreen();
    expect(screen.getByText("atualizado às 09:00")).toBeOnTheScreen();
    expect(screen.queryByText(/atualizado em/)).not.toBeOnTheScreen();
  });

  it("keeps the numbers offline and dates them on return, without reading", async () => {
    const { rerender, returnToApp } = await openHomeAt(
      new Date(2026, 11, 4, 18, 40),
    );
    setConnection(false);
    await rerender(<ManagerHome />);
    expect(screen.getByText("Sem conexão")).toBeOnTheScreen();
    jest.setSystemTime(new Date(2026, 11, 5, 9, 0));
    expect(screen.getByText("atualizado às 18:40")).toBeOnTheScreen();

    await returnToApp();

    expect(screen.getByText("atualizado em 04/12 às 18:40")).toBeOnTheScreen();
    expect(screen.getByText("R$ 10.000,00")).toBeOnTheScreen();
    expect(screen.getByText("Sem conexão")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  const pullToRefresh = () => {
    const { refreshControl } = screen.getByTestId("manager-home").props;
    return act(async () => refreshControl.props.onRefresh());
  };

  it("dates the numbers when a manual update fails after midnight", async () => {
    await openHomeAt(new Date(2026, 11, 4, 23, 50));
    jest.setSystemTime(new Date(2026, 11, 5, 0, 5));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));

    await pullToRefresh();

    expect(screen.getByText("atualizado em 04/12 às 23:50")).toBeOnTheScreen();
    expect(screen.getByText("R$ 10.000,00")).toBeOnTheScreen();
  });

  it("shows only the time after a manual update that succeeds after midnight", async () => {
    await openHomeAt(new Date(2026, 11, 4, 23, 50));
    jest.setSystemTime(new Date(2026, 11, 5, 0, 5));
    fetchMock.mockResolvedValueOnce(jsonResponse(weekly(2000000)));
    fetchMock.mockResolvedValueOnce(jsonResponse(noOverdue));
    queueChurnRiskResponse(fetchMock);

    await pullToRefresh();

    expect(screen.getByText("atualizado às 00:05")).toBeOnTheScreen();
  });
});

describe("weekly agenda from the portal", () => {
  const weeklyBody = {
    week: { start: "2026-11-23", end: "2026-11-29" },
    previousWeek: { start: "2026-11-16", end: "2026-11-22" },
    totalCents: 18450000,
    previousTotalCents: 16113537,
    bySeller: [],
    byState: [],
  };
  const lateCustomer = (code: string, companyName: string, days: number) => ({
    customerCode: code,
    companyName,
    seller: "Helena",
    state: "PE",
    overdueCents: 150000,
    maxDaysOverdue: days,
    receivables: [
      {
        number: 1,
        amountCents: 150000,
        dueOn: "2026-11-01",
        daysOverdue: days,
      },
    ],
  });
  const contract = (
    code: string,
    companyName: string,
    situation: string,
    noticeDeadline: string,
  ) => ({
    number: `CT-${code}`,
    customer: { code, companyName },
    endsOn: "2027-01-31",
    noticeDeadline,
    situation,
    hasAmendment: false,
  });
  const portal = {
    overdue: [
      lateCustomer("C3", "Elétrica Quarenta", 44),
      lateCustomer("C2", "Comercial Dois Sinais", 20),
      lateCustomer("C4", "Oficina Três Dias", 3),
    ],
    contracts: [
      contract(
        "C1",
        "Construtora Prazo Vencido",
        "notice_overdue",
        "2026-11-20",
      ),
      contract("C2", "Comercial Dois Sinais", "notify_by", "2026-12-20"),
      contract("C5", "Loja Em Dia", "on_track", "2027-03-01"),
    ] as unknown[],
    contractsStatus: 200,
    // Holds the contracts reply until the test lets it through.
    contractsGate: undefined as Promise<void> | undefined,
  };

  beforeEach(() => {
    portal.contractsStatus = 200;
    portal.contractsGate = undefined;
    fetchMock.mockImplementation((url: string) => {
      if (url.endsWith("/api/v1/sales-dashboard/weekly-revenue"))
        return Promise.resolve(jsonResponse(weeklyBody));
      if (url.endsWith("/api/v1/sales-dashboard/overdue-customers"))
        return Promise.resolve(
          jsonResponse({ asOf: "2026-11-30", customers: portal.overdue }),
        );
      if (url.endsWith("/api/v1/churn-risk"))
        return Promise.resolve(
          jsonResponse({
            asOf: "2026-12-07",
            source: "days_rule",
            scoredOn: "2026-12-07",
            counts: { high: 9, medium: 14 },
            customers: [],
          }),
        );
      if (url.endsWith("/api/v1/contracts")) {
        const reply = () =>
          portal.contractsStatus === 200
            ? jsonResponse({ asOf: "2026-11-30", contracts: portal.contracts })
            : jsonResponse({}, { status: portal.contractsStatus });
        return (portal.contractsGate ?? Promise.resolve()).then(reply);
      }
      return Promise.resolve(jsonResponse({}, { status: 404 }));
    });
  });

  const agenda = () =>
    within(within(screen.getByTestId("open-box")).getByTestId("weekly-agenda"));
  const subjectNames = () =>
    agenda()
      .getAllByTestId("agenda-subject")
      .map((subject) => within(subject).getByRole("header").props.children);

  async function openAgenda() {
    await renderWithProviders(<ManagerHome />);
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Abrir Pautas da semana" }),
    );
  }

  it("lists the portal's subjects in the web portal's order, with no example notice", async () => {
    await openAgenda();

    expect(subjectNames()).toEqual([
      "Construtora Prazo Vencido",
      "Comercial Dois Sinais",
      "Elétrica Quarenta",
      "Oficina Três Dias",
    ]);
    expect(screen.getByTestId("agenda-summary")).toHaveTextContent(
      "4 assuntos pedem a sua atenção.",
    );
    expect(agenda().getByText("0 de 4 tratados")).toBeOnTheScreen();
    expect(agenda().getByText("Prazo de aviso vencido")).toBeOnTheScreen();
    expect(agenda().getByText("Avisar até 20/12/2026")).toBeOnTheScreen();
    expect(agenda().getByText("2 sinais ligados")).toBeOnTheScreen();
    expect(
      agenda().getByText(
        "O prazo para avisar sobre a renovação venceu em 20/11/2026. O contrato CT-C1 termina em 31/01/2027.",
      ),
    ).toBeOnTheScreen();
    expect(
      agenda().getByText(
        "Tem R$ 1.500,00 vencidos; o título mais antigo venceu há 44 dias.",
      ),
    ).toBeOnTheScreen();
    expect(screen.queryAllByText(/exemplo/i)).toHaveLength(0);
    expect(screen.queryByText(/Demonstração/)).not.toBeOnTheScreen();
  });

  it("lists only the five most urgent and counts them all", async () => {
    portal.overdue = [
      ...portal.overdue,
      lateCustomer("C6", "Mercado Seis", 2),
      lateCustomer("C7", "Mercado Sete", 1),
      lateCustomer("C8", "Mercado Oito", 1),
    ];
    try {
      await openAgenda();

      expect(agenda().getAllByTestId("agenda-subject")).toHaveLength(5);
      expect(
        agenda().getByText("Os 5 mais urgentes de 7 assuntos."),
      ).toBeOnTheScreen();
      expect(screen.getByTestId("agenda-summary")).toHaveTextContent(
        "7 assuntos pedem a sua atenção.",
      );

      for (let handled = 0; handled < 5; handled += 1) {
        await fireEvent.press(agenda().getAllByText("Já tratei")[0]!);
      }

      expect(agenda().getByText("5 de 5 tratados")).toBeOnTheScreen();
      expect(
        agenda().getByText("Você tratou os 5 assuntos listados."),
      ).toBeOnTheScreen();
      expect(agenda().queryByText("Pauta em dia")).not.toBeOnTheScreen();
      expect(screen.getByTestId("agenda-summary")).toHaveTextContent(
        "2 assuntos pedem a sua atenção.",
      );
    } finally {
      portal.overdue = portal.overdue.slice(0, 3);
    }
  });

  it("says the agenda is up to date once every portal subject is handled", async () => {
    await openAgenda();

    for (let handled = 0; handled < 4; handled += 1) {
      await fireEvent.press(agenda().getAllByText("Já tratei")[0]!);
    }

    expect(agenda().getByText("Pauta em dia")).toBeOnTheScreen();
    expect(
      agenda().getByText("Você tratou os 4 assuntos listados."),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("agenda-summary")).not.toBeOnTheScreen();
  });

  it("keeps the figures when the contracts fail and reads again on retry", async () => {
    portal.contractsStatus = 503;
    await openAgenda();

    expect(
      agenda().getByText("Não foi possível montar as pautas."),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("agenda-summary")).not.toBeOnTheScreen();
    expect(
      within(screen.getByTestId("card-late")).getByText("3 clientes"),
    ).toBeOnTheScreen();

    portal.contractsStatus = 200;
    let release!: () => void;
    portal.contractsGate = new Promise((resolve) => {
      release = resolve;
    });
    // The press settles only once the held reading is answered.
    const pressed = fireEvent.press(
      agenda().getByRole("button", { name: "Tentar de novo" }),
    );

    expect(await agenda().findByText("Carregando pautas…")).toBeOnTheScreen();
    expect(
      agenda().queryByText("Não foi possível montar as pautas."),
    ).not.toBeOnTheScreen();

    await act(async () => release());
    await pressed;
    await waitFor(() =>
      expect(agenda().getAllByTestId("agenda-subject")).toHaveLength(4),
    );
    expect(screen.getByTestId("agenda-summary")).toHaveTextContent(
      "4 assuntos pedem a sua atenção.",
    );
  });

  it("says so when no subject needs attention", async () => {
    const { overdue, contracts } = portal;
    portal.overdue = [];
    portal.contracts = [
      contract("C5", "Loja Em Dia", "on_track", "2027-03-01"),
    ];
    try {
      await openAgenda();

      expect(
        agenda().getByText("Nenhum assunto pede a sua atenção agora."),
      ).toBeOnTheScreen();
      expect(screen.queryByTestId("agenda-summary")).not.toBeOnTheScreen();
    } finally {
      portal.overdue = overdue;
      portal.contracts = contracts;
    }
  });

  it("previews a message that names only the company and the subjects", async () => {
    await openAgenda();
    const second = within(agenda().getAllByTestId("agenda-subject")[1]!);

    await fireEvent.press(second.getByText("Falar com Helena"));

    expect(
      screen.getByText(
        "Helena, sobre o cliente Comercial Dois Sinais: o prazo para avisar sobre a renovação do contrato está perto de vencer e há pagamentos em atraso. Consegue falar com eles esta semana e me contar como foi?",
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/Demonstração/)).not.toBeOnTheScreen();
  });

  it("offers no message for a customer without a known seller", async () => {
    await openAgenda();
    const first = within(agenda().getAllByTestId("agenda-subject")[0]!);

    expect(first.queryByText(/^Falar com/)).not.toBeOnTheScreen();
    expect(first.getByText("Já tratei")).toBeOnTheScreen();
  });
});
