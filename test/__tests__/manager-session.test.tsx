import { useNetInfo } from "@react-native-community/netinfo";
import { renderRouter } from "expo-router/testing-library";
import { useSyncExternalStore } from "react";
import { AccessibilityInfo, AppState, StyleSheet } from "react-native";

import { env } from "@/config/env";
import { httpClient } from "@/services/http";
import {
  lastFigures,
  resetLastFiguresForTests,
} from "@/services/storage/last-figures";
import { trackAppState } from "@test/mocks/app-state";
import { setConnection } from "@test/mocks/connection";
import {
  queueChurnRiskResponse,
  queueDashboardResponses,
  queueNoticeResponseOnce,
  storedFigures,
} from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { manualAsync } from "@test/mocks/manual-async";
import { figuresKey, mockSecureStore } from "@test/mocks/secure-store";
import { act, fireEvent, screen, waitFor } from "@test/render";

jest.mock("@/styles/global.css", () => ({}));
jest.mock("react-native-safe-area-context", () => {
  const mock = jest.requireActual(
    "react-native-safe-area-context/jest/mock",
  ).default;
  return {
    ...mock,
    initialWindowMetrics: {
      ...mock.initialWindowMetrics,
      insets: { top: 23, right: 7, bottom: 19, left: 11 },
    },
  };
});
const fetchMock = mockFetch();
const { session, figures } = mockSecureStore();
const { read: readToken, write: writeToken, clear: clearToken } = session;
const sessionToken = "saved-manager-token";
const currentUserUrl = `${env.apiBaseUrl}/api/v1/auth/me`;
const manager = {
  id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
  email: "manager@example.test",
  role: "MANAGER",
};

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function observeConnection() {
  const hook = jest.mocked(useNetInfo);
  let current = hook.getMockImplementation()!();
  const subscribers = new Set<() => void>();

  const subscribe = (notify: () => void) => {
    subscribers.add(notify);
    return () => {
      subscribers.delete(notify);
    };
  };
  const snapshot = () => current;
  function useConnectionSnapshot() {
    return useSyncExternalStore(subscribe, snapshot);
  }
  hook.mockImplementation(useConnectionSnapshot);

  return (connected: boolean | null) => {
    setConnection(connected);
    current = hook.getMockImplementation()!();
    hook.mockImplementation(useConnectionSnapshot);
    for (const notify of subscribers) notify();
  };
}

async function openApp(initialUrl = "/") {
  const app = await renderRouter("./src/app", { initialUrl });
  return { pathname: () => app.getPathname(), unmount: app.unmount };
}

async function submitManagerCredentials() {
  await fireEvent.changeText(screen.getByLabelText("E-mail"), manager.email);
  await fireEvent.changeText(
    screen.getByLabelText("Senha"),
    "test-only password",
  );
  await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
}

async function openWithSavedManager(customerCount = 1) {
  session.value = sessionToken;
  fetchMock.mockResolvedValueOnce(jsonResponse(manager));
  queueDashboardResponses(fetchMock, customerCount);
  queueNoticeResponseOnce(fetchMock);

  const app = await openApp();
  await waitFor(() =>
    expect(fetchMock).toHaveBeenCalledWith(
      currentUserUrl,
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: `Bearer ${sessionToken}`,
        }),
      }),
    ),
  );
  expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  return app;
}

async function expectSignedOut(app: Awaited<ReturnType<typeof openApp>>) {
  await waitFor(() => expect(app.pathname()).toBe("/login"));
  expect(screen.queryByText("Risco de perda")).toBeNull();
}

describe("manager session restoration", () => {
  it("waits for the API to validate a saved token before opening home", async () => {
    session.value = sessionToken;
    let resolveValidation!: (value: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          resolveValidation = resolve;
        }),
    );

    await openApp();

    expect(screen.queryByText("Risco de perda")).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      currentUserUrl,
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: `Bearer ${sessionToken}`,
        }),
      }),
    );
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);
    await act(async () => resolveValidation(jsonResponse(manager)));

    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(6);
    // The first test of the file also pays for loading every route.
  }, 60_000);

  it("restores a previous valid session after the app remounts", async () => {
    const initial = await openWithSavedManager();
    await initial.unmount();
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);

    await openApp();

    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(12);
    for (const [url, options] of fetchMock.mock.calls.filter(
      ([url]) => url === currentUserUrl,
    )) {
      expect(url).toBe(currentUserUrl);
      expect(options.method).toBe("GET");
    }
    expect(
      fetchMock.mock.calls.filter(([url]) => url === currentUserUrl),
    ).toHaveLength(2);
  });

  it.each([
    ["expired session", jsonResponse({}, { status: 401 })],
    ["non-manager role", jsonResponse({ ...manager, role: "SELLER" })],
  ])(
    "clears a saved token for %s on startup",
    async (_description, response) => {
      session.value = sessionToken;
      fetchMock.mockResolvedValueOnce(response);

      await expectSignedOut(await openApp());

      expect(clearToken).toHaveBeenCalledTimes(1);
      expect(session.value).toBeNull();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it("keeps manager access closed when device storage could not be read", async () => {
    readToken.mockRejectedValueOnce(new Error("Unable to read device storage"));

    const app = await openApp();

    await waitFor(() => expect(readToken).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Risco de perda")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(app.pathname()).toBe("/login");
  });

  it("keeps manager access closed after a failed save, then allows retry", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: sessionToken, user: manager }),
    );
    writeToken.mockRejectedValueOnce(
      new Error("Unable to write device storage"),
    );
    const app = await openApp("/login");

    await submitManagerCredentials();

    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    await expectSignedOut(app);
    expect(session.value).toBeNull();

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: sessionToken, user: manager }),
    );
    queueDashboardResponses(fetchMock);
    await submitManagerCredentials();

    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
    expect(session.value).toBe(sessionToken);
  });

  it("shows offline status without inventing last numbers and rechecks on retry", async () => {
    setConnection(false);
    session.value = sessionToken;
    const app = await openApp();

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(screen.queryByText("Risco de perda")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(clearToken).not.toHaveBeenCalled();

    setConnection(true);
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("revalidates on reconnect and clears a token the API rejects", async () => {
    setConnection(false);
    const changeConnection = observeConnection();
    session.value = sessionToken;
    const app = await openApp();
    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => changeConnection(true));

    await expectSignedOut(app);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(session.value).toBeNull();
  });

  it("retries a failed manual validation when the device reconnects mid-request", async () => {
    setConnection(false);
    const changeConnection = observeConnection();
    session.value = sessionToken;
    const app = await openApp();
    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();

    let rejectOfflineRequest!: (reason: Error) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<never>((_resolve, reject) => {
          rejectOfflineRequest = reject;
        }),
    );
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => changeConnection(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);
    await act(async () =>
      rejectOfflineRequest(new TypeError("Connection lost during the request")),
    );

    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(7);
    expect(clearToken).not.toHaveBeenCalled();
  });

  it("keeps the loaded numbers and their original update time after going offline", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 10, 30, 12));
    const changeConnection = observeConnection();
    const app = await openWithSavedManager();
    const updated = await screen.findByText(/Atualizado às/i);
    const originalTimestamp = updated.props.children;

    jest.advanceTimersByTime(2 * 60 * 1000);
    await act(async () => changeConnection(false));

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(screen.getByText("Risco de perda")).toBeOnTheScreen();
    expect(screen.getByText(/Atualizado às/i)).toHaveTextContent(
      originalTimestamp,
    );
    expect(fetchMock).toHaveBeenCalledTimes(6);
    expect(app.pathname()).toBe("/");
  });

  it("shows no manager content offline without a saved token", async () => {
    setConnection(false);

    await expectSignedOut(await openApp());

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
  });
});

describe("authenticated transport and expiry", () => {
  it("sends the active token to DistriLux but omits it for another origin", async () => {
    await openWithSavedManager();
    fetchMock.mockResolvedValue(jsonResponse({}));

    await httpClient.get("/api/v1/manager-data");
    await httpClient.get("https://other.example.test/data");

    expect(fetchMock).toHaveBeenNthCalledWith(
      7,
      `${env.apiBaseUrl}/api/v1/manager-data`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${sessionToken}`,
        }),
      }),
    );
    const [, externalRequest] = fetchMock.mock.calls[7];
    expect(externalRequest.headers).not.toHaveProperty("Authorization");
  });

  it("clears the token when an authenticated request gets 401", async () => {
    const app = await openWithSavedManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => {
      await expect(
        httpClient.get("/api/v1/manager-data"),
      ).rejects.toMatchObject({ status: 401 });
    });

    await expectSignedOut(app);
    expect(session.value).toBeNull();
    expect(clearToken).toHaveBeenCalledTimes(1);

    await app.unmount();
    await expectSignedOut(await openApp());
    expect(fetchMock).toHaveBeenCalledTimes(7);
  });

  it("revalidates on foreground entry and clears an expired session", async () => {
    const subscribe = jest.spyOn(AppState, "addEventListener");
    const app = await openWithSavedManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    const foregroundListener = subscribe.mock.calls.find(
      ([event]) => event === "change",
    )?.[1];
    expect(foregroundListener).toBeDefined();
    await act(async () => {
      foregroundListener?.("background");
      foregroundListener?.("active");
    });

    await expectSignedOut(app);
    expect(fetchMock).toHaveBeenCalledTimes(7);
    expect(session.value).toBeNull();
  });

  it("signs out when the session expired while the app was in the background, though home reads again too", async () => {
    const appState = trackAppState();
    const app = await openWithSavedManager();
    fetchMock.mockResolvedValue(jsonResponse({}, { status: 401 }));

    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });

    await expectSignedOut(app);
    expect(session.value).toBeNull();
    expect(screen.queryByText("R$ 184.500,00")).toBeNull();
    // The session check, notice read, dashboard readings and contracts, all answered with 401.
    expect(fetchMock).toHaveBeenCalledTimes(11);
    expect(
      fetchMock.mock.calls
        .slice(3)
        .map(([url]) => String(url).split("/api")[1]),
    ).toEqual(
      expect.arrayContaining([
        "/v1/auth/me",
        "/v1/sales-dashboard/weekly-revenue",
        "/v1/sales-dashboard/overdue-customers",
        "/v1/churn-risk",
        "/v1/contracts",
      ]),
    );
  });

  it("keeps the current session after a transient authenticated failure", async () => {
    const app = await openWithSavedManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));

    await expect(httpClient.get("/api/v1/manager-data")).rejects.toMatchObject({
      status: 503,
    });

    expect(app.pathname()).toBe("/");
    expect(screen.getByText("Risco de perda")).toBeOnTheScreen();
    expect(session.value).toBe(sessionToken);
    expect(clearToken).not.toHaveBeenCalled();
  });

  it("drops the open list when the session expires and starts again at home", async () => {
    const app = await openWithSavedManager();
    queueChurnRiskResponse(fetchMock, [
      {
        customerCode: "C-001",
        companyName: "Comercial Exemplo Trinta e Um",
        seller: "Helena",
        segment: "varejo",
        band: "high",
        mainReason: "comprou menos",
        lastPurchaseOn: null,
        revenue12mCents: 10000,
        contactedAt: null,
      },
    ]);
    await fireEvent.press(screen.getByTestId("card-risk"));
    expect(
      await screen.findByText("Comercial Exemplo Trinta e Um"),
    ).toBeOnTheScreen();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => {
      await expect(
        httpClient.get("/api/v1/manager-data"),
      ).rejects.toMatchObject({ status: 401 });
    });
    await expectSignedOut(app);
    expect(
      screen.queryByText("Comercial Exemplo Trinta e Um", {
        includeHiddenElements: true,
      }),
    ).toBeNull();
    expect(
      screen.queryByTestId("manager-home", { includeHiddenElements: true }),
    ).toBeNull();

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: "new-manager-token", user: manager }),
    );
    queueDashboardResponses(fetchMock);
    await submitManagerCredentials();

    expect(await screen.findByTestId("card-risk")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(
      screen.queryByText("Comercial Exemplo Trinta e Um", {
        includeHiddenElements: true,
      }),
    ).toBeNull();
  });

  it("ignores a delayed 401 after the manager signs in again", async () => {
    const app = await openWithSavedManager();
    let resolveOldRequest!: (value: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          resolveOldRequest = resolve;
        }),
    );
    const oldRequest = httpClient
      .get("/api/v1/older-request")
      .catch((error: unknown) => error);
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await act(async () => {
      await expect(
        httpClient.get("/api/v1/newer-request"),
      ).rejects.toMatchObject({ status: 401 });
    });
    await expectSignedOut(app);

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: "new-manager-token", user: manager }),
    );
    queueDashboardResponses(fetchMock);
    await submitManagerCredentials();
    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();

    await act(async () => {
      resolveOldRequest(jsonResponse({}, { status: 401 }));
      await expect(oldRequest).resolves.toMatchObject({ status: 401 });
    });

    expect(app.pathname()).toBe("/");
    expect(session.value).toBe("new-manager-token");
    expect(clearToken).toHaveBeenCalledTimes(1);
  });
});

describe("retained figures through session transitions", () => {
  it.each([
    ["401", jsonResponse({}, { status: 401 })],
    ["another role", jsonResponse({ ...manager, role: "SELLER" })],
  ])(
    "erases retained figures when startup validation reports %s (T13)",
    async (_label, response) => {
      session.value = sessionToken;
      figures.value = JSON.stringify(storedFigures);
      fetchMock.mockResolvedValueOnce(response);

      const app = await openApp();
      await expectSignedOut(app);

      await waitFor(() => expect(figures.value).toBeNull());
      expect(session.value).toBeNull();
      expect(await lastFigures.read()).toBeNull();
      await app.unmount();
      resetLastFiguresForTests();
      setConnection(false);
      await expectSignedOut(await openApp());
      expect(screen.queryByText(/números de|R\$/)).toBeNull();
    },
  );

  it("erases retained figures when reconnecting returns 401 (T13)", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(
      new Date(storedFigures.sessionActiveAt).getTime() + 60_000,
    );
    setConnection(false);
    const setOnline = observeConnection();
    session.value = sessionToken;
    figures.value = JSON.stringify(storedFigures);
    const app = await openApp();
    expect(
      await screen.findByText(/^Sem conexão · números de /),
    ).toBeOnTheScreen();

    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await act(async () => setOnline(true));
    await expectSignedOut(app);

    await waitFor(() => expect(figures.value).toBeNull());
    expect(session.value).toBeNull();
    expect(await lastFigures.read()).toBeNull();
    await app.unmount();
    resetLastFiguresForTests();
    setConnection(false);
    await expectSignedOut(await openApp());
    expect(screen.queryByText(/números de|R\$/)).toBeNull();
  });

  it.each([false, true])(
    "erases retained figures on an authenticated 401 even if erase fails: %s (T13, T21)",
    async (eraseFails) => {
      const app = await openWithSavedManager();
      figures.value = JSON.stringify(storedFigures);
      if (eraseFails) {
        figures.clear.mockRejectedValue(new Error("Unable to delete"));
        figures.write.mockRejectedValue(new Error("Unable to overwrite"));
      }
      fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

      await act(async () => {
        await expect(
          httpClient.get("/api/v1/manager-data"),
        ).rejects.toMatchObject({ status: 401 });
      });
      await expectSignedOut(app);

      await waitFor(() =>
        expect(figures.clear).toHaveBeenCalledWith(figuresKey),
      );
      expect(session.value).toBeNull();
      if (eraseFails) {
        expect(figures.write).toHaveBeenCalledWith(
          figuresKey,
          "",
          expect.anything(),
        );
        expect(figures.value).toBe(JSON.stringify(storedFigures));
      } else {
        expect(figures.value).toBeNull();
      }
      expect(await lastFigures.read()).toBeNull();
      await app.unmount();
      resetLastFiguresForTests();
      setConnection(false);
      await expectSignedOut(await openApp());
      expect(screen.queryByText(/números de|R\$/)).toBeNull();
    },
  );

  it.each([false, true])(
    "attempts to erase leftovers with no readable token even if erase fails: %s (T16, T21)",
    async (eraseFails) => {
      figures.value = JSON.stringify(storedFigures);
      if (eraseFails) {
        figures.clear.mockRejectedValue(new Error("Unable to delete"));
        figures.write.mockRejectedValue(new Error("Unable to overwrite"));
      }
      setConnection(false);

      await expectSignedOut(await openApp());

      await waitFor(() =>
        expect(figures.clear).toHaveBeenCalledWith(figuresKey),
      );
      if (eraseFails) {
        expect(figures.write).toHaveBeenCalledWith(
          figuresKey,
          "",
          expect.anything(),
        );
      } else {
        expect(figures.value).toBeNull();
      }
      expect(await lastFigures.read()).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("erases leftovers before persisting the new token (T17)", async () => {
    const app = await openApp("/login");
    await expectSignedOut(app);
    figures.clear.mockClear();
    figures.value = JSON.stringify(storedFigures);
    const deletion = manualAsync<void>();
    figures.clear.mockImplementationOnce(async () => {
      await deletion.fn();
      figures.value = null;
    });
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: sessionToken, user: manager }),
    );
    queueDashboardResponses(fetchMock);

    await submitManagerCredentials();
    try {
      expect(deletion.fn).toHaveBeenCalledTimes(1);
      expect(session.value).toBeNull();
      expect(writeToken).not.toHaveBeenCalled();
      await expectSignedOut(app);
    } finally {
      await act(async () => deletion.call(0).resolve());
    }

    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(figures.clear).toHaveBeenCalledWith(figuresKey);
    expect(figures.clear.mock.invocationCallOrder[0]).toBeLessThan(
      writeToken.mock.invocationCallOrder[0],
    );
    expect(session.value).toBe(sessionToken);
    await waitFor(() =>
      expect(JSON.parse(figures.value ?? "null")).toMatchObject({
        weeklyRevenueCents: 18450000,
        lateCustomers: { count: 1, overdueCents: 10000 },
      }),
    );
  });

  it("blocks sign-in with existing storage feedback when leftovers cannot be erased (T17)", async () => {
    const app = await openApp("/login");
    await expectSignedOut(app);
    figures.value = JSON.stringify(storedFigures);
    figures.clear.mockRejectedValue(new Error("Unable to delete"));
    figures.write.mockRejectedValue(new Error("Unable to overwrite"));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: sessionToken, user: manager }),
    );

    await submitManagerCredentials();

    await waitFor(() =>
      expect(figures.write).toHaveBeenCalledWith(
        figuresKey,
        "",
        expect.anything(),
      ),
    );
    expect(
      await screen.findByText(
        "Não foi possível entrar agora. Tente novamente.",
      ),
    ).toBeOnTheScreen();
    await expectSignedOut(app);
    expect(writeToken).not.toHaveBeenCalled();
    expect(session.value).toBeNull();
  });
});

describe("dashboard reading retention", () => {
  it("stores exactly the fresh aggregates and their on-screen fetch time after sign-in (T01)", async () => {
    jest.useFakeTimers();
    const fetchedAt = new Date(2026, 10, 30, 14, 32);
    jest.setSystemTime(fetchedAt);
    const app = await openApp("/login");
    await expectSignedOut(app);
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: sessionToken, user: manager }),
    );
    queueNoticeResponseOnce(fetchMock);
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        week: storedFigures.week,
        previousWeek: { start: "2026-11-16", end: "2026-11-22" },
        totalCents: storedFigures.weeklyRevenueCents,
        previousTotalCents: storedFigures.previousWeeklyRevenueCents,
        bySeller: [
          {
            seller: "Private Seller",
            totalCents: 10000,
            previousTotalCents: 10000,
          },
        ],
        byState: [
          { state: "PE", totalCents: 10000, previousTotalCents: 10000 },
        ],
      }),
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        asOf: "2026-11-30",
        customers: [
          {
            customerCode: "PRIVATE-CUSTOMER-CODE",
            companyName: "Private Company",
            seller: "Private Seller",
            state: "PE",
            overdueCents: 10000,
            maxDaysOverdue: 5,
            receivables: [
              {
                number: 987654321,
                amountCents: 10000,
                dueOn: "2026-11-25",
                daysOverdue: 5,
              },
            ],
          },
        ],
      }),
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        asOf: "2026-12-07",
        source: "days_rule",
        scoredOn: "2026-12-07",
        counts: { high: 9, medium: 14 },
        customers: [
          {
            customerCode: "PRIVATE-RISK-CODE",
            companyName: "Private Risk Company",
            seller: "Private Seller",
            segment: "varejo",
            band: "high",
            mainReason: "comprou menos",
            lastPurchaseOn: null,
            revenue12mCents: 10000,
            contactedAt: null,
          },
        ],
      }),
    );

    await submitManagerCredentials();

    expect(await screen.findByText("atualizado às 14:32")).toBeOnTheScreen();
    await waitFor(() => expect(figures.value).not.toBeNull());
    const raw = figures.value as string;
    expect(JSON.parse(raw)).toEqual({
      ...storedFigures,
      lateCustomers: { count: 1, overdueCents: 10000 },
      risk: {
        high: 9,
        medium: 14,
        scoredOn: "2026-12-07",
        source: "days_rule",
      },
      fetchedAt: fetchedAt.toISOString(),
      sessionActiveAt: fetchedAt.toISOString(),
    });
    expect(raw).not.toMatch(
      /PRIVATE-CUSTOMER-CODE|PRIVATE-RISK-CODE|Private Company|Private Risk Company|Private Seller|"PE"|987654321/,
    );
  });
});

describe("offline aggregate presentation", () => {
  const notice = "Sem conexão · números de 30/11 às 14h32";
  const fetched = new Date(2026, 10, 30, 14, 32);
  const later = new Date(2026, 10, 30, 16);
  const localReading = {
    ...storedFigures,
    fetchedAt: fetched.toISOString(),
    sessionActiveAt: fetched.toISOString(),
  };
  const limitReached = new Date(2026, 10, 30, 16, 32);

  function seedOffline(raw = JSON.stringify(localReading), now = later) {
    jest.useFakeTimers();
    jest.setSystemTime(now);
    setConnection(false);
    session.value = sessionToken;
    figures.value = raw;
  }

  it.each(["/", "/churn-risk"])(
    "restores actual aggregates offline at %s and opens protected content on reconnect (T02)",
    async (path) => {
      jest.useFakeTimers();
      jest.setSystemTime(fetched);
      const app = await openWithSavedManager(12);
      await app.unmount();
      resetLastFiguresForTests();
      jest.setSystemTime(later);
      fetchMock.mockClear();
      setConnection(false);
      const setOnline = observeConnection();

      await openApp(path);

      expect(await screen.findByText(notice)).toBeOnTheScreen();
      expect(
        screen.getByText("Semana passada (23/11 a 29/11)"),
      ).toBeOnTheScreen();
      expect(screen.getByText("R$ 184.500,00")).toBeOnTheScreen();
      expect(
        screen.getByText(/^14,5% acima da semana anterior/),
      ).toBeOnTheScreen();
      expect(screen.getByText("12 clientes")).toBeOnTheScreen();
      expect(screen.getByText("R$ 1.200,00 vencidos")).toBeOnTheScreen();
      expect(
        screen.queryByText(/16h00|atualizado|dados de exemplo/i),
      ).toBeNull();
      expect(screen.getByTestId("card-risk")).toBeOnTheScreen();
      expect(screen.getByText("9 alto · 14 médio")).toBeOnTheScreen();
      expect(screen.getByText("calculado em 07/12/2026")).toBeOnTheScreen();
      expect(
        screen.getByText("Nota provisória: dias sem comprar"),
      ).toBeOnTheScreen();
      expect(
        screen.queryByRole("button", { name: /Risco de perda/ }),
      ).toBeNull();
      expect(screen.queryByText("Comercial Exemplo Trinta e Um")).toBeNull();
      expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(session.value).toBe(sessionToken);
      const scroll = screen.getByTestId("offline-figures");
      expect(scroll.type).toBe("RCTScrollView");
      expect(scroll).not.toHaveProp("scrollEnabled", false);
      const insets = StyleSheet.flatten(scroll.props.style);
      expect(insets).toMatchObject({
        paddingTop: 39,
        paddingBottom: 35,
        paddingLeft: 11,
        paddingRight: 7,
      });

      fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
      await fireEvent.press(
        screen.getByRole("button", { name: "Tentar novamente" }),
      );
      expect(await screen.findByText(notice)).toBeOnTheScreen();

      fetchMock.mockResolvedValueOnce(jsonResponse(manager));
      if (path === "/") {
        queueDashboardResponses(fetchMock);
        queueNoticeResponseOnce(fetchMock);
      } else
        fetchMock.mockResolvedValueOnce(
          jsonResponse({
            asOf: "2026-12-07",
            source: "model",
            scoredOn: "2026-12-07",
            counts: { high: 1, medium: 0 },
            customers: [
              {
                customerCode: "C-001",
                companyName: "Comercial Exemplo Trinta e Um",
                seller: "Helena",
                segment: "varejo",
                band: "high",
                mainReason: "comprou menos",
                lastPurchaseOn: null,
                revenue12mCents: 10000,
                contactedAt: null,
              },
            ],
          }),
        );
      await act(async () => setOnline(true));
      if (path === "/") {
        expect(await screen.findByTestId("manager-home")).toBeOnTheScreen();
      } else {
        expect(
          await screen.findByText("Comercial Exemplo Trinta e Um"),
        ).toBeOnTheScreen();
      }
      expect(screen.queryByText(notice)).toBeNull();
    },
  );

  it.each([null, "{"])(
    "shows only connection feedback when a stored record is unavailable: %s (T03, T10)",
    async (raw) => {
      seedOffline();
      figures.value = raw;
      await openApp();

      expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
      expect(
        screen.getByRole("button", { name: "Tentar novamente" }),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/últimos números|R\$|números de/)).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
      await waitFor(() => expect(figures.value).toBeNull());
    },
  );

  it("announces nothing during the read, then speaks the dated alert once (T19)", async () => {
    seedOffline();
    const pending = manualAsync<string | null>();
    figures.read.mockImplementationOnce(pending.fn);
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");

    await openApp();
    try {
      expect(figures.read).toHaveBeenCalledWith(figuresKey);
      expect(screen.queryByRole("alert")).toBeNull();
      expect(announce).not.toHaveBeenCalled();
    } finally {
      await act(async () =>
        pending.call(0).resolve(JSON.stringify(localReading)),
      );
    }

    expect(
      await screen.findByRole("alert", { name: notice }),
    ).toBeOnTheScreen();
    expect(screen.getByText(notice)).toBeOnTheScreen();
    expect(announce.mock.calls).toEqual([[notice]]);
  });

  it.each([
    [0, 0, "nenhum título vencido"],
    [2, -12505, "-R$ 125,05 vencidos"],
  ])(
    "keeps the old fetch date and correctly formats %i overdue customers (T09)",
    async (count, overdueCents, detail) => {
      seedOffline(
        JSON.stringify({
          ...localReading,
          previousWeeklyRevenueCents: 0,
          lateCustomers: { count, overdueCents },
        }),
      );

      await openApp();

      expect(await screen.findByText(notice)).toBeOnTheScreen();
      expect(screen.getByText(detail)).toBeOnTheScreen();
      expect(
        screen.getAllByText("sem semana anterior para comparar"),
      ).toHaveLength(1);
    },
  );

  it.each([false, true])(
    "shows the dated fallback on a dashboard transport failure with online reporting and timeout: %s (T04, T06)",
    async (timeout) => {
      jest.useFakeTimers();
      jest.setSystemTime(later);
      session.value = sessionToken;
      figures.value = JSON.stringify({
        ...localReading,
        weeklyRevenueCents: 1000000,
      });
      fetchMock.mockResolvedValueOnce(jsonResponse(manager));
      queueNoticeResponseOnce(fetchMock);
      if (timeout) {
        fetchMock.mockImplementationOnce(
          (_url, options: RequestInit) =>
            new Promise((_resolve, reject) => {
              options.signal?.addEventListener(
                "abort",
                () =>
                  reject(
                    Object.assign(new Error("Request aborted"), {
                      name: "AbortError",
                    }),
                  ),
                { once: true },
              );
            }),
        );
      } else {
        fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
      }
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ asOf: "2026-11-30", customers: [] }),
      );
      queueChurnRiskResponse(fetchMock);
      await openApp();
      if (timeout) await act(async () => jest.advanceTimersByTimeAsync(15000));

      expect(await screen.findByText(notice)).toBeOnTheScreen();
      expect(screen.getAllByText(notice)).toHaveLength(1);
      expect(screen.getByText("R$ 10.000,00")).toBeOnTheScreen();
      expect(
        screen.getByText("Não foi possível carregar os números"),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/atualizado às/)).toBeNull();

      const now = new Date(2026, 10, 30, 16, 5);
      jest.setSystemTime(now);
      queueDashboardResponses(fetchMock);
      await fireEvent.press(
        screen.getByRole("button", { name: "Tentar de novo" }),
      );
      expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
      expect(screen.getByText("atualizado às 16:05")).toBeOnTheScreen();
      expect(screen.queryByText(notice)).toBeNull();
      await waitFor(() =>
        expect(JSON.parse(figures.value ?? "null")).toMatchObject({
          weeklyRevenueCents: 18450000,
          fetchedAt: now.toISOString(),
        }),
      );
    },
  );

  it("revalidates when reconnecting through unknown connectivity (T02)", async () => {
    seedOffline();
    const setOnline = observeConnection();
    await openApp();
    expect(await screen.findByText(notice)).toBeOnTheScreen();

    await act(async () => setOnline(null));
    const response = manualAsync<ReturnType<typeof jsonResponse>>();
    fetchMock.mockImplementationOnce(response.fn);
    await act(async () => setOnline(true));

    try {
      expect(response.fn).toHaveBeenCalledTimes(1);
      expect(
        await screen.findByText("Verificando sua sessão…"),
      ).toBeOnTheScreen();
      expect(screen.queryByText(notice)).toBeNull();
      expect(screen.queryByText("R$ 184.500,00")).toBeNull();
    } finally {
      await act(async () =>
        response.call(0).resolve(jsonResponse({}, { status: 401 })),
      );
    }
    expect(await screen.findByLabelText("E-mail")).toBeOnTheScreen();
  });

  it.each([500, 200])(
    "keeps a dated fallback through reconnection and an unsuccessful HTTP %i retry (T04, T06)",
    async (status) => {
      session.value = sessionToken;
      figures.value = JSON.stringify(localReading);
      const setOnline = observeConnection();
      fetchMock.mockResolvedValueOnce(jsonResponse(manager));
      queueNoticeResponseOnce(fetchMock);
      fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ asOf: "2026-11-30", customers: [] }),
      );
      queueChurnRiskResponse(fetchMock);
      await openApp();
      expect(await screen.findByText(notice)).toBeOnTheScreen();

      await act(async () => setOnline(false));
      await act(async () => setOnline(true));
      expect(screen.getByText(notice)).toBeOnTheScreen();
      expect(fetchMock).toHaveBeenCalledTimes(7);

      fetchMock.mockResolvedValueOnce(jsonResponse({}, { status }));
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ asOf: "2026-11-30", customers: [] }),
      );
      queueChurnRiskResponse(fetchMock);
      await fireEvent.press(
        screen.getByRole("button", { name: "Tentar de novo" }),
      );

      expect(
        await screen.findByText("Não foi possível carregar os números"),
      ).toBeOnTheScreen();
      expect(screen.getByText(notice)).toBeOnTheScreen();
      expect(screen.getByText("R$ 184.500,00")).toBeOnTheScreen();
      expect(screen.queryByText(/atualizado às/)).toBeNull();
    },
  );

  it("keeps the ordinary dashboard error when the transport fails with no saved reading (T04)", async () => {
    session.value = sessionToken;
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueNoticeResponseOnce(fetchMock);
    fetchMock.mockRejectedValueOnce(new TypeError("Network unavailable"));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ asOf: "2026-11-30", customers: [] }),
    );
    queueChurnRiskResponse(fetchMock);
    await openApp();

    expect(
      await screen.findByText("Não foi possível carregar os números"),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar de novo" }),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/R\$|números de/)).toBeNull();
  });

  it.each(["network", "timeout", "500"])(
    "keeps stored values hidden while validating and after a %s at online startup (T20)",
    async (failure) => {
      jest.useFakeTimers();
      session.value = sessionToken;
      figures.value = JSON.stringify(localReading);
      const response = manualAsync<ReturnType<typeof jsonResponse>>();
      fetchMock.mockImplementationOnce((_url, options: RequestInit) => {
        if (failure === "timeout") {
          options.signal?.addEventListener(
            "abort",
            () =>
              response.call(0).reject(
                Object.assign(new Error("Request aborted"), {
                  name: "AbortError",
                }),
              ),
            { once: true },
          );
        }
        return response.fn();
      });

      await openApp();
      expect(
        await screen.findByText("Verificando sua sessão…"),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/R\$|números de/)).toBeNull();
      expect(figures.read).not.toHaveBeenCalled();

      await act(async () => {
        if (failure === "network")
          response.call(0).reject(new TypeError("Network unavailable"));
        else if (failure === "500")
          response.call(0).resolve(jsonResponse({}, { status: 500 }));
        else await jest.advanceTimersByTimeAsync(15000);
      });
      expect(
        await screen.findByText("Não foi possível verificar a sessão"),
      ).toBeOnTheScreen();
      expect(
        screen.getByRole("button", { name: "Tentar novamente" }),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/R\$|números de/)).toBeNull();
      expect(figures.read).not.toHaveBeenCalled();
    },
  );

  it("shows only connection feedback when opened offline 2 hours after the last accepted request (C1)", async () => {
    seedOffline(undefined, limitReached);
    await openApp();

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/R\$|números de/)).toBeNull();
    await waitFor(() => expect(figures.value).toBeNull());
    expect(session.value).toBe(sessionToken);
    expect(clearToken).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("hides and erases figures on the open offline screen when the 2-hour limit passes (C1)", async () => {
    seedOffline();
    await openApp();
    expect(await screen.findByText(notice)).toBeOnTheScreen();

    await act(async () =>
      jest.advanceTimersByTimeAsync(limitReached.getTime() - later.getTime()),
    );

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(screen.queryByText(/R\$|números de/)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
    await waitFor(() => expect(figures.value).toBeNull());
    expect(session.value).toBe(sessionToken);
    expect(clearToken).not.toHaveBeenCalled();
  });

  it("drops figures past the limit when the offline app returns from 3 hours in the background (C1)", async () => {
    const subscribe = jest.spyOn(AppState, "addEventListener");
    seedOffline();
    await openApp();
    expect(await screen.findByText(notice)).toBeOnTheScreen();
    const listeners = subscribe.mock.calls
      .filter(([event]) => event === "change")
      .map(([, listener]) => listener);

    await act(async () => {
      for (const listener of listeners) listener("background");
    });
    // Timers do not run while the app is suspended; only the clock moves.
    jest.setSystemTime(new Date(2026, 10, 30, 19));
    await act(async () => {
      for (const listener of listeners) listener("active");
    });

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(screen.queryByText(/R\$|números de/)).toBeNull();
    await waitFor(() => expect(figures.value).toBeNull());
    expect(session.value).toBe(sessionToken);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("hides stored values while an offline retry validates the token (T20)", async () => {
    seedOffline();
    await openApp();
    expect(await screen.findByText(notice)).toBeOnTheScreen();
    const response = manualAsync<ReturnType<typeof jsonResponse>>();
    fetchMock.mockImplementationOnce(response.fn);

    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    try {
      expect(
        await screen.findByText("Verificando sua sessão…"),
      ).toBeOnTheScreen();
      expect(screen.queryByText(notice)).toBeNull();
      expect(screen.queryByText("R$ 184.500,00")).toBeNull();
    } finally {
      await act(async () =>
        response.call(0).reject(new TypeError("Network unavailable")),
      );
    }
    expect(await screen.findByText(notice)).toBeOnTheScreen();
  });
});
