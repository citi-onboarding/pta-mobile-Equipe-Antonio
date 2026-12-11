import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { mockFetch, jsonResponse } from "@test/mocks/http";
import { manualAsync } from "@test/mocks/manual-async";
import { mockSecureStore } from "@test/mocks/secure-store";
import { act, waitFor } from "@test/render";

jest.mock("@/styles/global.css", () => ({}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const fetchMock = mockFetch();
const { session } = mockSecureStore();
const manager = {
  id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
  email: "manager@example.test",
  role: "MANAGER",
};
const notices = {
  asOf: "2026-12-08",
  notices: [
    {
      kind: "contract_notice",
      title: "Prazo de aviso de contrato",
      detail: "Contrato DEMO-031 de Obras Exemplo: avisar até 20/12/2026.",
      referenceDate: "2026-12-20",
      link: "/contratos",
    },
    {
      kind: "order_waiting_finance",
      title: "Pedido aguardando o financeiro",
      detail:
        "Pedido de R$ 18.400,00 de Comercial Exemplo, vendedor Vendedor Exemplo, aguarda o financeiro desde 03/12/2026.",
      referenceDate: "2026-12-03",
      link: "/pedidos/order-1",
    },
  ],
};

let noticesStatus = 200;
let noticeCount = 2;
let revenueStatus = 200;
let restoreClock: (() => void) | undefined;

/**
 * Moves the device clock by `offsetMs` from now on, keeping it running. Only
 * `Date.now` moves, so the router's timers still run.
 */
function moveClock(offsetMs: number) {
  const realNow = Date.now.bind(Date);
  const spy = jest
    .spyOn(Date, "now")
    .mockImplementation(() => realNow() + offsetMs);
  restoreClock = () => spy.mockRestore();
}

function noticeRequests() {
  return fetchMock.mock.calls.filter(([url]) =>
    String(url).endsWith("/api/v1/notices"),
  );
}

async function revealSignOut() {
  if (!screen.queryByRole("button", { name: "Fechar menu" })) {
    await fireEvent.press(screen.getByRole("button", { name: "Abrir menu" }));
  }
  const account = screen.getByRole("button", { name: "Gerência" });
  if (!account.props.accessibilityState?.expanded) {
    await fireEvent.press(account);
  }
}

async function signInAgain() {
  await fireEvent.changeText(screen.getByLabelText("E-mail"), manager.email);
  await fireEvent.changeText(
    screen.getByLabelText("Senha"),
    "test-only password",
  );
  await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
}

function responseFor(input: RequestInfo | URL) {
  const url = String(input);
  if (url.endsWith("/api/v1/auth/me")) return jsonResponse(manager);
  if (url.endsWith("/api/v1/auth/login")) {
    return jsonResponse({ token: "new-manager-token", user: manager });
  }
  if (url.endsWith("/api/v1/auth/logout")) {
    return jsonResponse(null, { status: 204 });
  }
  if (url.endsWith("/api/v1/sales-dashboard/weekly-revenue")) {
    if (revenueStatus !== 200) {
      return jsonResponse({}, { status: revenueStatus });
    }
    return jsonResponse({
      week: { start: "2026-11-23", end: "2026-11-29" },
      previousWeek: { start: "2026-11-16", end: "2026-11-22" },
      totalCents: 18450000,
      previousTotalCents: 16113537,
      bySeller: [],
      byState: [],
    });
  }
  if (url.endsWith("/api/v1/sales-dashboard/overdue-customers")) {
    return jsonResponse({ asOf: "2026-11-30", customers: [] });
  }
  if (url.endsWith("/api/v1/notices")) {
    return jsonResponse(
      noticesStatus === 200
        ? { ...notices, notices: notices.notices.slice(0, noticeCount) }
        : {},
      {
        status: noticesStatus,
      },
    );
  }
  return jsonResponse({}, { status: 404 });
}

beforeEach(() => {
  session.value = "notices-manager-token";
  noticesStatus = 200;
  noticeCount = 2;
  revenueStatus = 200;
  fetchMock
    .mockReset()
    .mockImplementation(async (input: RequestInfo | URL) => responseFor(input));
});

afterEach(() => {
  restoreClock?.();
  restoreClock = undefined;
  jest.useRealTimers();
});

describe("notices navigation", () => {
  it("shows an empty list, its read time, and a zero-count shortcut", async () => {
    noticeCount = 0;
    const app = await renderRouter("./src/app", { initialUrl: "/" });

    await fireEvent.press(
      await screen.findByRole("button", { name: "Avisos (0)" }),
    );

    expect(await screen.findByText("Nenhum aviso agora")).toBeOnTheScreen();
    expect(screen.getByText(/atualizado às/)).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/notices");
  });

  it("opens from the counted home shortcut and returns home", async () => {
    const app = await renderRouter("./src/app", { initialUrl: "/" });
    const shortcut = await screen.findByRole("button", { name: "Avisos (2)" });

    await fireEvent.press(shortcut);
    expect(await screen.findByText(notices.notices[0].title)).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/notices");

    await fireEvent.press(
      screen.getByRole("button", { name: "Voltar para a tela inicial" }),
    );
    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/");
  });

  it("returns home when the notices route is opened directly", async () => {
    const app = await renderRouter("./src/app", { initialUrl: "/notices" });
    expect(await screen.findByText(notices.notices[0].title)).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Voltar para a tela inicial" }),
    );
    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/");
  });

  it("refreshes the home count on return and does not read from the hidden home", async () => {
    const app = await renderRouter("./src/app", { initialUrl: "/" });
    await fireEvent.press(
      await screen.findByRole("button", { name: "Avisos (2)" }),
    );
    expect(await screen.findByText(notices.notices[0].title)).toBeOnTheScreen();
    expect(
      fetchMock.mock.calls.filter(([url]) =>
        String(url).endsWith("/api/v1/notices"),
      ),
    ).toHaveLength(1);

    noticeCount = 1;
    const pendingRefresh = manualAsync<ReturnType<typeof jsonResponse>>();
    fetchMock.mockImplementationOnce(pendingRefresh.fn);
    await fireEvent.press(
      screen.getByRole("button", { name: "Voltar para a tela inicial" }),
    );

    await waitFor(() => expect(pendingRefresh.fn).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Avisos" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Avisos (2)" })).toBeNull();
    await act(async () =>
      pendingRefresh
        .call(0)
        .resolve(
          jsonResponse({ ...notices, notices: notices.notices.slice(0, 1) }),
        ),
    );
    expect(
      await screen.findByRole("button", { name: "Avisos (1)" }),
    ).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/");
    const noticeCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).endsWith("/api/v1/notices"),
    );
    expect(noticeCalls).toHaveLength(2);
    expect(noticeCalls[0][1]).toEqual(
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer notices-manager-token",
        }),
      }),
    );
  });

  it("S3-44-A2: opens the list with the reading the shortcut counted", async () => {
    noticeCount = 1;
    await renderRouter("./src/app", { initialUrl: "/" });
    const shortcut = await screen.findByRole("button", {
      name: "Avisos (1)",
    });
    noticeCount = 2;

    await fireEvent.press(shortcut);

    expect(await screen.findByText(notices.notices[0].title)).toBeOnTheScreen();
    expect(screen.queryByText(notices.notices[1].title)).toBeNull();
    expect(noticeRequests()).toHaveLength(1);

    await fireEvent.press(
      screen.getByRole("button", { name: "Voltar para a tela inicial" }),
    );
    expect(
      await screen.findByRole("button", { name: "Avisos (2)" }),
    ).toBeOnTheScreen();
    expect(noticeRequests()).toHaveLength(2);
  });

  it.each([
    ["5 minutes old", 5 * 60 * 1000],
    ["dated after the device clock", -60 * 1000],
  ])("reads again when the counted reading is %s", async (_case, offsetMs) => {
    noticeCount = 1;
    await renderRouter("./src/app", { initialUrl: "/" });
    const shortcut = await screen.findByRole("button", {
      name: "Avisos (1)",
    });
    noticeCount = 2;
    moveClock(offsetMs);

    await fireEvent.press(shortcut);

    expect(await screen.findByText(notices.notices[1].title)).toBeOnTheScreen();
    expect(noticeRequests()).toHaveLength(2);
  });

  it("goes to sign-in when the read of an old counted reading answers 401", async () => {
    noticeCount = 1;
    const app = await renderRouter("./src/app", { initialUrl: "/" });
    const shortcut = await screen.findByRole("button", { name: "Avisos (1)" });
    noticesStatus = 401;
    moveClock(5 * 60 * 1000);

    await fireEvent.press(shortcut);

    await waitFor(() => expect(app.getPathname()).toBe("/login"));
    expect(screen.queryByText(notices.notices[0].title)).toBeNull();
    expect(noticeRequests()).toHaveLength(2);
  });

  it.each([
    [
      "sign-out",
      async () => {
        await revealSignOut();
        await fireEvent.press(screen.getByRole("button", { name: "Sair" }));
      },
    ],
    [
      "a 401 on another read",
      async () => {
        revenueStatus = 401;
        await fireEvent.press(
          screen.getByRole("button", { name: "Atualizar números" }),
        );
      },
    ],
  ])(
    "drops the counted reading on %s and reads again in the new session",
    async (_case, leave) => {
      noticeCount = 1;
      const app = await renderRouter("./src/app", { initialUrl: "/" });
      await screen.findByRole("button", { name: "Avisos (1)" });

      await leave();
      await waitFor(() => expect(app.getPathname()).toBe("/login"));
      expect(screen.queryByText(/Avisos/)).toBeNull();

      revenueStatus = 200;
      noticeCount = 2;
      await signInAgain();
      await fireEvent.press(
        await screen.findByRole("button", { name: "Avisos (2)" }),
      );

      expect(
        await screen.findByText(notices.notices[1].title),
      ).toBeOnTheScreen();
      expect(noticeRequests()).toHaveLength(2);
    },
  );

  it.each([403, 404, 500])(
    "shows no sample data after HTTP %i and retries to a successful list",
    async (status) => {
      noticesStatus = status;
      const app = await renderRouter("./src/app", { initialUrl: "/notices" });

      expect(
        await screen.findByRole("alert", {
          name: "Não foi possível carregar os avisos.",
        }),
      ).toBeOnTheScreen();
      expect(screen.queryByText("dados de exemplo")).toBeNull();
      expect(screen.queryByText(/Exemplo/)).toBeNull();

      noticesStatus = 200;
      await fireEvent.press(
        screen.getByRole("button", { name: "Tentar novamente" }),
      );

      expect(
        await screen.findByText(notices.notices[0].title),
      ).toBeOnTheScreen();
      expect(screen.queryByText("dados de exemplo")).toBeNull();
      expect(app.getPathname()).toBe("/notices");
    },
  );
});

describe("manager access to notices", () => {
  it("redirects a signed-out direct entry before requesting notices", async () => {
    session.value = null;
    const app = await renderRouter("./src/app", { initialUrl: "/notices" });

    await waitFor(() => expect(app.getPathname()).toBe("/login"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lets session handling redirect after a notices 401 without showing a read error", async () => {
    noticesStatus = 401;
    const app = await renderRouter("./src/app", { initialUrl: "/notices" });

    await waitFor(() => expect(app.getPathname()).toBe("/login"));
    expect(
      screen.queryByText("Não foi possível carregar os avisos."),
    ).toBeNull();
  });
});
