import { useNetInfo } from "@react-native-community/netinfo";
import * as SecureStore from "expo-secure-store";
import { renderRouter } from "expo-router/testing-library";
import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

import { env } from "@/config/env";
import { httpClient } from "@/services/http";
import { setConnection } from "@test/mocks/connection";
import { queueDashboardResponses } from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, fireEvent, screen, waitFor } from "@test/render";

jest.mock("@/styles/global.css", () => ({}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
const fetchMock = mockFetch();
const readToken = jest.mocked(SecureStore.getItemAsync);
const writeToken = jest.mocked(SecureStore.setItemAsync);
const clearToken = jest.mocked(SecureStore.deleteItemAsync);
const sessionToken = "saved-manager-token";
const currentUserUrl = `${env.apiBaseUrl}/api/v1/auth/me`;
const manager = {
  id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
  email: "manager@example.test",
  role: "MANAGER",
};

let savedToken: string | null;

beforeEach(() => {
  savedToken = null;

  readToken.mockReset().mockImplementation(async () => savedToken);
  writeToken.mockReset().mockImplementation(async (_key, token) => {
    savedToken = token;
  });
  clearToken.mockReset().mockImplementation(async () => {
    savedToken = null;
  });
});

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

  return (connected: boolean) => {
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

async function openWithSavedManager() {
  savedToken = sessionToken;
  fetchMock.mockResolvedValueOnce(jsonResponse(manager));
  queueDashboardResponses(fetchMock);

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
  expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  return app;
}

async function expectSignedOut(app: Awaited<ReturnType<typeof openApp>>) {
  await waitFor(() => expect(app.pathname()).toBe("/login"));
  expect(screen.queryByText("Clientes em risco")).toBeNull();
}

describe("manager session restoration", () => {
  it("waits for the API to validate a saved token before opening home", async () => {
    savedToken = sessionToken;
    let resolveValidation!: (value: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          resolveValidation = resolve;
        }),
    );

    await openApp();

    expect(screen.queryByText("Clientes em risco")).toBeNull();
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
    await act(async () => resolveValidation(jsonResponse(manager)));

    expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    // The first test of the file also pays for loading every route.
  }, 60_000);

  it("restores a previous valid session after the app remounts", async () => {
    const initial = await openWithSavedManager();
    await initial.unmount();
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);

    await openApp();

    expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(6);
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
      savedToken = sessionToken;
      fetchMock.mockResolvedValueOnce(response);

      await expectSignedOut(await openApp());

      expect(clearToken).toHaveBeenCalledTimes(1);
      expect(savedToken).toBeNull();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it("keeps manager access closed when device storage could not be read", async () => {
    readToken.mockRejectedValueOnce(new Error("Unable to read device storage"));

    const app = await openApp();

    await waitFor(() => expect(readToken).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Clientes em risco")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(app.pathname()).toBe("/login");
  });

  it("keeps manager access closed after a failed save, then allows retry", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ token: sessionToken, user: manager }),
    );
    writeToken.mockRejectedValueOnce(
      new Error("Unable to write device storage"),
    );
    const app = await openApp("/login");

    await submitManagerCredentials();

    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    await expectSignedOut(app);
    expect(savedToken).toBeNull();

    await submitManagerCredentials();

    expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();
    expect(savedToken).toBe(sessionToken);
  });

  it("shows offline status without inventing last numbers and rechecks on retry", async () => {
    setConnection(false);
    savedToken = sessionToken;
    const app = await openApp();

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(screen.queryByText("Clientes em risco")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(clearToken).not.toHaveBeenCalled();

    setConnection(true);
    fetchMock.mockResolvedValueOnce(jsonResponse(manager));
    queueDashboardResponses(fetchMock);
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("revalidates on reconnect and clears a token the API rejects", async () => {
    setConnection(false);
    const changeConnection = observeConnection();
    savedToken = sessionToken;
    const app = await openApp();
    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => changeConnection(true));

    await expectSignedOut(app);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(savedToken).toBeNull();
  });

  it("retries a failed manual validation when the device reconnects mid-request", async () => {
    setConnection(false);
    const changeConnection = observeConnection();
    savedToken = sessionToken;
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
    await act(async () =>
      rejectOfflineRequest(new TypeError("Connection lost during the request")),
    );

    expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(4);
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
    expect(screen.getByText("Clientes em risco")).toBeOnTheScreen();
    expect(screen.getByText(/Atualizado às/i)).toHaveTextContent(
      originalTimestamp,
    );
    expect(fetchMock).toHaveBeenCalledTimes(3);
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
      4,
      `${env.apiBaseUrl}/api/v1/manager-data`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${sessionToken}`,
        }),
      }),
    );
    const [, externalRequest] = fetchMock.mock.calls[4];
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
    expect(savedToken).toBeNull();
    expect(clearToken).toHaveBeenCalledTimes(1);

    await app.unmount();
    await expectSignedOut(await openApp());
    expect(fetchMock).toHaveBeenCalledTimes(4);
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
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(savedToken).toBeNull();
  });

  it("keeps the current session after a transient authenticated failure", async () => {
    const app = await openWithSavedManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));

    await expect(httpClient.get("/api/v1/manager-data")).rejects.toMatchObject({
      status: 503,
    });

    expect(app.pathname()).toBe("/");
    expect(screen.getByText("Clientes em risco")).toBeOnTheScreen();
    expect(savedToken).toBe(sessionToken);
    expect(clearToken).not.toHaveBeenCalled();
  });

  it("drops the open list when the session expires and starts again at home", async () => {
    const app = await openWithSavedManager();
    await fireEvent.press(screen.getByTestId("card-risk"));
    expect(await screen.findByText("Construtora Exemplo")).toBeOnTheScreen();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => {
      await expect(
        httpClient.get("/api/v1/manager-data"),
      ).rejects.toMatchObject({ status: 401 });
    });
    await expectSignedOut(app);
    expect(
      screen.queryByText("Construtora Exemplo", {
        includeHiddenElements: true,
      }),
    ).toBeNull();
    expect(
      screen.queryByTestId("manager-home", { includeHiddenElements: true }),
    ).toBeNull();

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: "new-manager-token", user: manager }),
    );
    await submitManagerCredentials();

    expect(await screen.findByTestId("card-risk")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(
      screen.queryByText("Construtora Exemplo", {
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
    await submitManagerCredentials();
    expect(await screen.findByText("Clientes em risco")).toBeOnTheScreen();

    await act(async () => {
      resolveOldRequest(jsonResponse({}, { status: 401 }));
      await expect(oldRequest).resolves.toMatchObject({ status: 401 });
    });

    expect(app.pathname()).toBe("/");
    expect(savedToken).toBe("new-manager-token");
    expect(clearToken).toHaveBeenCalledTimes(1);
  });
});
