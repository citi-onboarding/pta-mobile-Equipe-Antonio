import { router } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { AccessibilityInfo, AppState } from "react-native";

import { env } from "@/config/env";
import { httpClient } from "@/services/http";
import {
  lastFigures,
  resetLastFiguresForTests,
} from "@/services/storage/last-figures";
import { setConnection } from "@test/mocks/connection";
import {
  queueChurnRiskResponse,
  queueDashboardResponses,
  queueNoticeResponseOnce,
  storedFigures,
} from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { manualAsync } from "@test/mocks/manual-async";
import {
  figuresKey,
  mockSecureStore,
  sessionKey,
} from "@test/mocks/secure-store";
import { act, fireEvent, screen, waitFor } from "@test/render";

/**
 * Sign-out crosses the session provider, the auth feature and the manager
 * layout, so it is checked here through the real routes.
 */
jest.mock("@/styles/global.css", () => ({}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const fetchMock = mockFetch();
const { session, figures } = mockSecureStore();
const { write: writeToken, clear: clearToken } = session;
const sessionToken = "saved-manager-token";
const newToken = "new-manager-token";
const currentUserUrl = `${env.apiBaseUrl}/api/v1/auth/me`;
const logoutUrl = `${env.apiBaseUrl}/api/v1/auth/logout`;
const expiredNotice = "Sessão vencida. Entre novamente.";
const manager = {
  id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
  email: "manager@example.test",
  role: "MANAGER",
};

function repairStorage() {
  session.reset();
}

/** Neither deleting nor overwriting works, so the token stays where it is. */
function breakStorage() {
  clearToken.mockRejectedValue(new Error("Unable to delete"));
  writeToken.mockRejectedValue(new Error("Unable to write"));
}

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

type App = Awaited<ReturnType<typeof openApp>>;

async function openApp(initialUrl = "/") {
  const app = await renderRouter("./src/app", { initialUrl });
  return { pathname: () => app.getPathname(), unmount: app.unmount };
}

/**
 * Home asks for its readings as soon as it mounts, so they are queued before
 * the app opens; queued later, a home reading would take the logout answer.
 */
async function openWithSavedManager() {
  session.value = sessionToken;
  fetchMock.mockResolvedValueOnce(jsonResponse(manager));
  queueDashboardResponses(fetchMock);
  queueNoticeResponseOnce(fetchMock);
  const app = await openApp();
  expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  return app;
}

async function openRiskList() {
  queueChurnRiskResponse(fetchMock);
  await fireEvent.press(screen.getByTestId("card-risk"));
  expect(
    await screen.findByText("Comercial Exemplo Trinta e Um"),
  ).toBeOnTheScreen();
}

async function signInAgain() {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({ token: newToken, user: manager }),
  );
  queueDashboardResponses(fetchMock);
  queueNoticeResponseOnce(fetchMock);
  await fireEvent.changeText(screen.getByLabelText("E-mail"), manager.email);
  await fireEvent.changeText(
    screen.getByLabelText("Senha"),
    "test-only password",
  );
  await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
  expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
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

async function pressSignOut() {
  await revealSignOut();
  await fireEvent.press(screen.getByRole("button", { name: "Sair" }));
}

function answerLogout() {
  fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));
}

/** Queues a response that is only delivered when the test says so. */
function holdNextResponse() {
  let reply!: (response: ReturnType<typeof jsonResponse>) => void;
  fetchMock.mockImplementationOnce(
    () =>
      new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
        reply = resolve;
      }),
  );
  return (response: ReturnType<typeof jsonResponse>) => reply(response);
}

function currentUserRequests(): RequestInit[] {
  return fetchMock.mock.calls
    .filter(([url]) => url === currentUserUrl)
    .map(([, request]) => request);
}

function logoutRequests(): RequestInit[] {
  return fetchMock.mock.calls
    .filter(([url]) => url === logoutUrl)
    .map(([, request]) => request);
}

function expectNoManagerContent() {
  const hidden = { includeHiddenElements: true };
  expect(screen.queryByTestId("manager-home", hidden)).toBeNull();
  expect(screen.queryByText("Clientes em risco", hidden)).toBeNull();
  expect(screen.queryByText("Risco de perda", hidden)).toBeNull();
  expect(
    screen.queryByText("Comercial Exemplo Trinta e Um", hidden),
  ).toBeNull();
}

async function expectSignedOut(app: App) {
  await waitFor(() => expect(app.pathname()).toBe("/login"));
  expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
  expect(screen.getByLabelText("Senha")).toBeOnTheScreen();
  expectNoManagerContent();
}

describe("manager sign-out", () => {
  it("revokes the session, erases the token and returns to sign-in", async () => {
    const app = await openWithSavedManager();
    answerLogout();

    await pressSignOut();

    await expectSignedOut(app);
    expect(logoutRequests()).toHaveLength(1);
    const [request] = logoutRequests();
    expect(request.method).toBe("POST");
    expect(request.body).toBeUndefined();
    expect(request.headers).toHaveProperty(
      "Authorization",
      `Bearer ${sessionToken}`,
    );
    expect(session.value).toBeNull();
    // The first test of the file also pays for loading every route.
  }, 60_000);

  it("offers one sign-out action inside the account disclosure on home and on the list", async () => {
    const app = await openWithSavedManager();
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
    await revealSignOut();
    expect(screen.getAllByRole("button", { name: "Sair" })).toHaveLength(1);
    await fireEvent.press(screen.getByRole("button", { name: "Fechar menu" }));

    await openRiskList();
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
    await revealSignOut();
    expect(screen.getAllByRole("button", { name: "Sair" })).toHaveLength(1);
    answerLogout();
    await pressSignOut();

    await expectSignedOut(app);
  });

  it.each([
    ["a network failure", new TypeError("Network request failed")],
    ["a server error", jsonResponse({}, { status: 500 })],
    ["an unauthorized answer", jsonResponse({}, { status: 401 })],
  ])(
    "erases the token and logs nothing about it on %s",
    async (_case, outcome) => {
      const consoleSpies = (
        ["log", "info", "warn", "error", "debug"] as const
      ).map((method) => jest.spyOn(console, method));
      const app = await openWithSavedManager();
      if (outcome instanceof Error) fetchMock.mockRejectedValueOnce(outcome);
      else fetchMock.mockResolvedValueOnce(outcome);

      await pressSignOut();

      await expectSignedOut(app);
      // Leaving on purpose is not an expired session, even on a 401.
      expect(screen.queryByText(expiredNotice)).toBeNull();
      expect(logoutRequests()).toHaveLength(1);
      expect(session.value).toBeNull();
      const logged = consoleSpies
        .flatMap((spy) => spy.mock.calls.flat())
        .map((entry) =>
          entry instanceof Error
            ? `${entry.message} ${JSON.stringify(entry)}`
            : (JSON.stringify(entry) ?? String(entry)),
        )
        .join("\n");
      expect(logged).not.toContain(sessionToken);
    },
  );

  it("erases the token at once and gives up on the API after three seconds", async () => {
    jest.useFakeTimers();
    const app = await openWithSavedManager();
    fetchMock.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => {
            const error = new Error("Aborted");
            error.name = "AbortError";
            reject(error);
          });
        }),
    );

    await pressSignOut();

    expect(session.value).toBeNull();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2_999);
    });
    expect(app.pathname()).toBe("/");
    expect(screen.getByText("Saindo…")).toBeOnTheScreen();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1);
    });
    expect(app.pathname()).toBe("/login");
    expectNoManagerContent();
  });

  it("sends a single revocation on a double tap and says it is signing out", async () => {
    const app = await openWithSavedManager();
    const reply = holdNextResponse();

    await pressSignOut();
    await pressSignOut();

    expect(logoutRequests()).toHaveLength(1);
    const button = screen.getByRole("button", { name: "Sair" });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    expect(screen.getByText("Saindo…")).toHaveProp(
      "accessibilityLiveRegion",
      "polite",
    );
    await act(async () => reply(jsonResponse(null, { status: 204 })));
    await expectSignedOut(app);
  });

  it.each([
    ["the API confirms", jsonResponse(null, { status: 204 })],
    ["the device is offline", new TypeError("Network request failed")],
  ])("stays at sign-in after a restart when %s", async (_case, outcome) => {
    const app = await openWithSavedManager();
    if (outcome instanceof Error) fetchMock.mockRejectedValueOnce(outcome);
    else fetchMock.mockResolvedValueOnce(outcome);
    await pressSignOut();
    await expectSignedOut(app);
    await app.unmount();

    const restarted = await openApp();

    await expectSignedOut(restarted);
    expect(
      fetchMock.mock.calls.filter(([url]) => url === currentUserUrl),
    ).toHaveLength(1);
  });

  it("keeps manager content closed on back and direct links, without the token", async () => {
    const app = await openWithSavedManager();
    await openRiskList();
    answerLogout();
    await pressSignOut();
    await expectSignedOut(app);

    await act(async () => {
      if (router.canGoBack()) router.back();
    });
    await expectSignedOut(app);
    await act(async () => router.push("/churn-risk"));
    await expectSignedOut(app);
    await act(async () => router.push("/"));
    await expectSignedOut(app);

    fetchMock.mockResolvedValueOnce(jsonResponse({}));
    await httpClient.get("/api/v1/manager-data");
    expect(fetchMock.mock.lastCall?.[1].headers).not.toHaveProperty(
      "Authorization",
    );
  });

  it("overwrites a token it cannot delete, and a restart stays at sign-in", async () => {
    session.value = sessionToken;
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);
    const app = await openApp();
    expect(await screen.findByText(/184\.500/)).toBeOnTheScreen();
    clearToken.mockRejectedValue(new Error("Unable to delete"));
    answerLogout();

    await pressSignOut();

    await expectSignedOut(app);
    expect(writeToken).toHaveBeenCalledWith(sessionKey, "", expect.anything());
    expect(session.value).toBe("");
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      currentUserUrl,
      `${env.apiBaseUrl}/api/v1/notices`,
      `${env.apiBaseUrl}/api/v1/sales-dashboard/weekly-revenue`,
      `${env.apiBaseUrl}/api/v1/sales-dashboard/overdue-customers`,
      `${env.apiBaseUrl}/api/v1/churn-risk`,
      `${env.apiBaseUrl}/api/v1/contracts`,
      logoutUrl,
    ]);
    expect(currentUserRequests()).toHaveLength(1);
    fetchMock.mockClear();
    await app.unmount();

    await expectSignedOut(await openApp());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("allows signing in and out again with the new token", async () => {
    const app = await openWithSavedManager();
    answerLogout();
    await pressSignOut();
    await expectSignedOut(app);

    await signInAgain();

    expect(session.value).toBe(newToken);
    await revealSignOut();
    expect(screen.getByRole("button", { name: "Sair" })).toBeEnabled();
    answerLogout();
    await pressSignOut();
    await expectSignedOut(app);
    expect(logoutRequests().map((request) => request.headers)).toEqual([
      expect.objectContaining({ Authorization: `Bearer ${sessionToken}` }),
      expect.objectContaining({ Authorization: `Bearer ${newToken}` }),
    ]);
    expect(session.value).toBeNull();
  });

  it("keeps a newer session open when an old sign-out settles late", async () => {
    const subscribe = jest.spyOn(AppState, "addEventListener");
    const app = await openWithSavedManager();
    const reply = holdNextResponse();
    await pressSignOut();
    expect(logoutRequests()).toHaveLength(1);
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    const foreground = subscribe.mock.calls.find(
      ([event]) => event === "change",
    )?.[1];

    await act(async () => {
      foreground?.("background");
      foreground?.("active");
    });
    await expectSignedOut(app);
    expect(screen.queryByText(expiredNotice)).toBeNull();
    await signInAgain();
    await act(async () => reply(jsonResponse(null, { status: 204 })));

    expect(app.pathname()).toBe("/");
    await revealSignOut();
    expect(screen.getByRole("button", { name: "Sair" })).toBeEnabled();
    expect(session.value).toBe(newToken);
  });

  it("shows no expired-session notice when a home refresh answers 401 while signing out", async () => {
    const app = await openWithSavedManager();
    const reply = holdNextResponse();
    await pressSignOut();
    expect(logoutRequests()).toHaveLength(1);
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    const refreshControl = screen.getByTestId("manager-home", {
      includeHiddenElements: true,
    }).props.refreshControl;
    await act(async () => refreshControl.props.onRefresh());

    await expectSignedOut(app);
    expect(screen.queryByText(expiredNotice)).toBeNull();
    await act(async () => reply(jsonResponse(null, { status: 204 })));
    expect(screen.queryByText(expiredNotice)).toBeNull();
    expect(session.value).toBeNull();
  });
});

describe("without a confirmed manager session", () => {
  it.each([
    {
      state: "at sign-in",
      token: null,
      online: true,
      shows: "Entrar",
    },
    {
      state: "offline with a saved session",
      token: sessionToken,
      online: false,
      shows: "Sem conexão",
    },
    {
      state: "unable to verify a saved session",
      token: sessionToken,
      online: true,
      shows: "Não foi possível verificar a sessão",
    },
  ])("offers no sign-out $state", async ({ token, online, shows }) => {
    setConnection(online);
    session.value = token;
    fetchMock.mockResolvedValue(jsonResponse({}, { status: 500 }));

    await openApp();

    expect((await screen.findAllByText(shows)).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", {
        name: "Sair",
        includeHiddenElements: true,
      }),
    ).toBeNull();
    expect(logoutRequests()).toHaveLength(0);
  });
});

describe("a sign-out that cannot remove the token", () => {
  const TITLE = "Não foi possível apagar o acesso salvo neste aparelho";
  const offline = () => new TypeError("Network request failed");

  function expectNoSignIn() {
    const hidden = { includeHiddenElements: true };
    expect(screen.queryByLabelText("E-mail", hidden)).toBeNull();
    expect(screen.queryByLabelText("Senha", hidden)).toBeNull();
  }

  async function expectFailureScreen() {
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
    expectNoSignIn();
    expectNoManagerContent();
  }

  function pressRetry() {
    return fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
  }

  async function failToSignOutOffline() {
    const app = await openWithSavedManager();
    breakStorage();
    fetchMock.mockRejectedValueOnce(offline());
    await pressSignOut();
    await expectFailureScreen();
    return app;
  }

  /** Subscribes before the app mounts; call the result to enter foreground. */
  function watchForeground() {
    const subscribe = jest.spyOn(AppState, "addEventListener");
    return () =>
      act(async () => {
        const listener = subscribe.mock.calls.find(
          ([event]) => event === "change",
        )?.[1];
        listener?.("background");
        listener?.("active");
      });
  }

  it.each([
    {
      restart: "while the API is unreachable keeps content closed",
      answer: offline(),
      shows: "Não foi possível verificar a sessão",
    },
    {
      restart: "with an API that accepts the token restores the session",
      answer: jsonResponse(manager),
      shows: "Risco de perda",
    },
  ])(
    "does not show sign-in, and a restart $restart",
    async ({ answer, shows }) => {
      const app = await failToSignOutOffline();
      expect(session.value).toBe(sessionToken);
      for (const path of ["/login", "/", "/churn-risk"] as const) {
        await act(async () => router.push(path));
        await expectFailureScreen();
      }
      await app.unmount();
      if (answer instanceof Error) fetchMock.mockRejectedValueOnce(answer);
      else {
        fetchMock.mockResolvedValueOnce(answer);
        queueDashboardResponses(fetchMock);
        queueNoticeResponseOnce(fetchMock);
      }

      await openApp();

      expect(await screen.findByText(shows)).toBeOnTheScreen();
      if (!(answer instanceof Error)) {
        expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
      }
      expect(screen.queryByText("Risco de perda") !== null).toBe(
        shows === "Risco de perda",
      );
      expectNoSignIn();
      expect(session.value).toBe(sessionToken);
      const checks = currentUserRequests();
      expect(checks).toHaveLength(2);
      expect(checks[1].headers).toHaveProperty(
        "Authorization",
        `Bearer ${sessionToken}`,
      );
    },
  );

  it("retries until the token is gone, one revocation at a time", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const spoken = () =>
      announce.mock.calls.filter(([text]) => text === TITLE).length;
    const app = await failToSignOutOffline();
    const spokenOnce = spoken();

    fetchMock.mockRejectedValueOnce(offline());
    await pressRetry();
    await expectFailureScreen();
    expect(spoken()).toBe(spokenOnce + 1);

    const reply = holdNextResponse();
    await pressRetry();
    await pressRetry();
    expect(logoutRequests()).toHaveLength(3);
    const button = screen.getByRole("button", { name: "Tentar novamente" });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    expect(screen.getByText("Saindo…")).toHaveProp(
      "accessibilityLiveRegion",
      "polite",
    );
    await act(async () => reply(jsonResponse(null, { status: 204 })));
    await expectFailureScreen();

    repairStorage();
    answerLogout();
    await pressRetry();

    await expectSignedOut(app);
    expect(session.value).toBeNull();
    expect(logoutRequests()).toHaveLength(4);
    expect(logoutRequests()[3].headers).toHaveProperty(
      "Authorization",
      `Bearer ${sessionToken}`,
    );
    await app.unmount();
    await expectSignedOut(await openApp());
    expect(
      fetchMock.mock.calls.filter(([url]) => url === currentUserUrl),
    ).toHaveLength(1);
  });

  it.each([204, 401, 500])(
    "ends on the failure notice when the logout answers %i",
    async (status) => {
      await openWithSavedManager();
      breakStorage();
      fetchMock.mockResolvedValueOnce(
        jsonResponse(status === 204 ? null : {}, { status }),
      );

      await pressSignOut();

      await expectFailureScreen();
      expect(session.value).toBe(sessionToken);
    },
  );

  it("ends on the failure notice when the logout gets no answer", async () => {
    jest.useFakeTimers();
    const app = await openWithSavedManager();
    breakStorage();
    fetchMock.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => {
            const error = new Error("Aborted");
            error.name = "AbortError";
            reject(error);
          });
        }),
    );

    await pressSignOut();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2_999);
    });
    expectNoSignIn();
    expect(app.pathname()).toBe("/");
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1);
    });

    await expectFailureScreen();
  });

  it("shows no sign-in on a 401 while the erase is still unsettled", async () => {
    const app = await openWithSavedManager();
    breakStorage();
    let failDelete!: (reason: Error) => void;
    clearToken.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          failDelete = reject;
        }),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await pressSignOut();

    expectNoSignIn();
    expect(app.pathname()).toBe("/");
    await act(async () => failDelete(new Error("Unable to delete")));
    await expectFailureScreen();
  });

  it.each([
    ["a 401", jsonResponse({}, { status: 401 })],
    ["another role", jsonResponse({ ...manager, role: "FINANCE" })],
  ])(
    "shows no sign-in when a foreground check answers %s",
    async (_case, answer) => {
      const enterForeground = watchForeground();
      await openWithSavedManager();
      breakStorage();
      const reply = holdNextResponse();
      await pressSignOut();

      fetchMock.mockResolvedValueOnce(answer);
      await enterForeground();
      expectNoSignIn();
      await act(async () => reply(jsonResponse(null, { status: 204 })));
      await expectFailureScreen();

      fetchMock.mockResolvedValueOnce(answer);
      await enterForeground();

      await expectFailureScreen();
      expect(
        fetchMock.mock.calls.filter(([url]) => url === currentUserUrl),
      ).toHaveLength(3);
    },
  );
});

describe("retained figures on sign-out", () => {
  it.each([true, false])(
    "erases retained figures even when revocation is offline: %s (T11)",
    async (online) => {
      const app = await openWithSavedManager();
      figures.value = JSON.stringify(storedFigures);
      if (online) answerLogout();
      else
        fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));

      await pressSignOut();
      await expectSignedOut(app);

      await waitFor(() => expect(figures.value).toBeNull());
      expect(await lastFigures.read()).toBeNull();
      expect(session.value).toBeNull();
      await app.unmount();
      resetLastFiguresForTests();
      setConnection(false);
      await expectSignedOut(await openApp());
      expect(screen.queryByText(/números de|R\$/)).toBeNull();
    },
  );

  it("overwrites figures that cannot be deleted (T12)", async () => {
    const app = await openWithSavedManager();
    figures.value = JSON.stringify(storedFigures);
    figures.clear.mockRejectedValue(new Error("Unable to delete"));
    answerLogout();

    await pressSignOut();
    await expectSignedOut(app);

    await waitFor(() => expect(figures.value).toBe(""));
    expect(await lastFigures.read()).toBeNull();
    expect(session.value).toBeNull();
  });

  it("erases the figures even when the token must stay stored (T12)", async () => {
    const app = await openWithSavedManager();
    figures.value = JSON.stringify(storedFigures);
    breakStorage();
    answerLogout();

    await pressSignOut();
    expect(
      await screen.findByText(
        "Não foi possível apagar o acesso salvo neste aparelho",
      ),
    ).toBeOnTheScreen();
    expectNoManagerContent();

    await waitFor(() => expect(figures.value).toBeNull());
    expect(session.value).toBe(sessionToken);
    expect(await lastFigures.read()).toBeNull();
    await app.unmount();
    resetLastFiguresForTests();
    setConnection(false);
    await openApp();
    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(screen.queryByText(/números de|R\$/)).toBeNull();
  });

  it("reaches sign-in while figure erasure is still pending (T21)", async () => {
    const app = await openWithSavedManager();
    figures.value = JSON.stringify(storedFigures);
    const deletion = manualAsync<void>();
    figures.clear.mockImplementationOnce(deletion.fn);
    answerLogout();

    try {
      await pressSignOut();
      await expectSignedOut(app);

      expect(figures.clear).toHaveBeenCalledWith(figuresKey);
      expect(session.value).toBeNull();
      expect(await lastFigures.read()).toBeNull();
    } finally {
      deletion.call(0).resolve();
    }
  });

  it("reaches sign-in even when figures cannot be deleted or overwritten (T21)", async () => {
    const app = await openWithSavedManager();
    figures.value = JSON.stringify(storedFigures);
    figures.clear.mockRejectedValue(new Error("Unable to delete"));
    figures.write.mockRejectedValue(new Error("Unable to overwrite"));
    answerLogout();

    await pressSignOut();
    await expectSignedOut(app);

    await waitFor(() =>
      expect(figures.write).toHaveBeenCalledWith(
        figuresKey,
        "",
        expect.anything(),
      ),
    );
    expect(session.value).toBeNull();
    expect(await lastFigures.read()).toBeNull();
  });
});

describe("dashboard requests crossing session cleanup", () => {
  async function openWithPersistedFigures() {
    session.value = sessionToken;
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);
    const app = await openApp();
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    return app;
  }

  async function holdDashboardRefresh() {
    const replyRevenue = holdNextResponse();
    const replyOverdue = holdNextResponse();
    const refreshControl = screen.getByTestId("manager-home", {
      includeHiddenElements: true,
    }).props.refreshControl;
    await act(async () => {
      void refreshControl.props.onRefresh();
    });
    return async () => {
      await act(async () => {
        replyRevenue(
          jsonResponse({
            week: storedFigures.week,
            previousWeek: { start: "2026-11-16", end: "2026-11-22" },
            totalCents: 3000000,
            previousTotalCents: 1000000,
            bySeller: [],
            byState: [],
          }),
        );
        replyOverdue(jsonResponse({ asOf: "2026-11-30", customers: [] }));
      });
    };
  }

  it.each([false, true])(
    "blocks saving while sign-out is pending, starting after foreground revalidation: %s (T14)",
    async (startDuringSignOut) => {
      const subscribe = jest.spyOn(AppState, "addEventListener");
      const app = await openWithPersistedFigures();
      await waitFor(() => expect(figures.write).toHaveBeenCalledTimes(1));
      const finishBefore = startDuringSignOut
        ? undefined
        : await holdDashboardRefresh();
      const finishLogout = holdNextResponse();

      await pressSignOut();
      expect(screen.getByText("Saindo…")).toBeOnTheScreen();
      await waitFor(() => expect(figures.value).toBeNull());
      if (startDuringSignOut) {
        const change = subscribe.mock.calls.find(
          ([event]) => event === "change",
        )?.[1];
        fetchMock.mockResolvedValueOnce(jsonResponse(manager));
        await act(async () => {
          change?.("background");
          change?.("active");
        });
        expect(
          fetchMock.mock.calls.filter(([url]) => url === currentUserUrl),
        ).toHaveLength(2);
      }

      const finish = finishBefore ?? (await holdDashboardRefresh());
      await finish();
      expect(screen.getByText("Saindo…")).toBeOnTheScreen();
      expect(figures.write).toHaveBeenCalledTimes(1);
      expect(figures.value).toBeNull();

      await act(async () => finishLogout(jsonResponse(null, { status: 204 })));
      await expectSignedOut(app);
    },
  );

  it("keeps the store empty when a pending load completes after a 401 (T14)", async () => {
    const app = await openWithPersistedFigures();
    await waitFor(() => expect(figures.write).toHaveBeenCalledTimes(1));
    const finish = await holdDashboardRefresh();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => {
      await expect(
        httpClient.get("/api/v1/manager-data"),
      ).rejects.toMatchObject({ status: 401 });
    });
    await expectSignedOut(app);
    await finish();

    expect(figures.write).toHaveBeenCalledTimes(1);
    expect(figures.value).toBeNull();
  });
});
