import { bindHttpSession } from "@/services/http";
import { trackAppState } from "@test/mocks/app-state";
import { setConnection } from "@test/mocks/connection";
import { queueChurnRiskResponse } from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { manualAsync } from "@test/mocks/manual-async";
import { act, renderWithProviders, screen, within } from "@test/render";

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
          seller: "Patricia",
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
          seller: "Patricia",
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
    expect(fetchMock).toHaveBeenCalledTimes(6);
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

    expect(fetchMock).toHaveBeenCalledTimes(6);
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
    expect(fetchMock).toHaveBeenCalledTimes(3);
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
