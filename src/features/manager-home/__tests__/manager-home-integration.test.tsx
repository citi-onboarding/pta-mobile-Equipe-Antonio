import { bindHttpSession } from "@/services/http";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, renderWithProviders, screen, within } from "@test/render";

import { ManagerHome } from "../index";

const fetchMock = mockFetch();
let unbind: (() => void) | undefined;

beforeEach(() => {
  unbind = bindHttpSession("manager-token", jest.fn());
});
afterEach(() => unbind?.());

it("connects the manager home to real portal values and keeps risk illustrative", async () => {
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

  await renderWithProviders(<ManagerHome />);
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  expect(
    within(screen.getByTestId("card-late")).getByText("1"),
  ).toBeOnTheScreen();
  expect(screen.getAllByText("dados de exemplo")).toHaveLength(1);
  expect(
    within(screen.getByTestId("card-risk")).getByText("dados de exemplo"),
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

  await renderWithProviders(<ManagerHome />);
  const late = within(await screen.findByTestId("card-late"));
  expect(late.getByText("1")).toBeOnTheScreen();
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
    const refreshControl =
      screen.getByTestId("manager-home").props.refreshControl;
    await act(async () => refreshControl.props.onRefresh());
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(screen.getByText("R$ 20.000,00")).toBeOnTheScreen();
    expect(screen.getByText(/^atualizado /).props.children).not.toEqual(before);
  } finally {
    jest.useRealTimers();
  }
});
