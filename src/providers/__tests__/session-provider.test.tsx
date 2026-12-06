import * as SecureStore from "expo-secure-store";
import { AppState, Pressable, Text } from "react-native";

import { env } from "@/config/env";
import { LoginScreen } from "@/features/auth";
import { httpClient } from "@/services/http";
import { setConnection } from "@test/mocks/connection";
import { jsonResponse, mockFetch, textResponse } from "@test/mocks/http";
import { act, fireEvent, renderWithProviders, screen } from "@test/render";

import { SessionProvider, useSession } from "../session-provider";

const fetchMock = mockFetch();
const read = jest.mocked(SecureStore.getItemAsync);
const write = jest.mocked(SecureStore.setItemAsync);
const clear = jest.mocked(SecureStore.deleteItemAsync);
const user = {
  id: "test-user",
  email: "manager@example.test",
  role: "MANAGER",
};

let signingOut: Promise<void> | undefined;
const revoke = async () => {
  await httpClient.post("/api/v1/auth/logout");
};

beforeEach(() => {
  signingOut = undefined;
  read.mockReset().mockResolvedValue("original-token");
  write.mockReset().mockResolvedValue(undefined);
  clear.mockReset().mockResolvedValue(undefined);
});

afterEach(() => jest.restoreAllMocks());

function SessionProbe() {
  const { status, sessionExpired, signIn, signOut, retry } = useSession();

  return (
    <>
      <Text>{status}</Text>
      <Text>{sessionExpired ? "expired notice" : "no expired notice"}</Text>
      <Pressable accessibilityRole="button" onPress={retry}>
        <Text>Retry</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => signIn("new-token")}>
        <Text>Start session</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          signingOut = signOut(revoke);
        }}
      >
        <Text>End session</Text>
      </Pressable>
    </>
  );
}

function LoginTransitionProbe() {
  const { status, signIn, sessionExpired } = useSession();
  return status === "signed-out" ? (
    <LoginScreen onSignIn={signIn} sessionExpired={sessionExpired} />
  ) : (
    <Text>{status}</Text>
  );
}

function ExpiryProbe() {
  const { status, signIn, sessionExpired } = useSession();
  return (
    <>
      <Text>{`${status}, ${sessionExpired ? "expired" : "not expired"}`}</Text>
      <Pressable accessibilityRole="button" onPress={() => signIn("new-token")}>
        <Text>Start session</Text>
      </Pressable>
    </>
  );
}

function renderLoginTransition() {
  return renderWithProviders(
    <SessionProvider>
      <LoginTransitionProbe />
    </SessionProvider>,
  );
}

function renderSession() {
  return renderWithProviders(
    <SessionProvider>
      <SessionProbe />
    </SessionProvider>,
  );
}

async function restoreManager() {
  fetchMock.mockResolvedValueOnce(jsonResponse(user));
  await renderSession();
  expect(await screen.findByText("authenticated")).toBeOnTheScreen();
}

describe("SessionProvider", () => {
  it("returns to login with an expired-session message after dashboard 401", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(user));
    await renderWithProviders(
      <SessionProvider>
        <LoginTransitionProbe />
      </SessionProvider>,
    );
    expect(await screen.findByText("authenticated")).toBeOnTheScreen();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => {
      await httpClient
        .get("/api/v1/sales-dashboard/weekly-revenue")
        .catch(() => {});
    });

    expect(
      await screen.findByText("Sessão vencida. Entre novamente."),
    ).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeOnTheScreen();
    expect(clear).toHaveBeenCalledWith("distrilux.manager.session");
  });

  it("says the session expired when the saved token gets 401 on opening", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await renderLoginTransition();

    expect(
      await screen.findByText("Sessão vencida. Entre novamente."),
    ).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeOnTheScreen();
  });

  it("does not say the session expired when the saved token has another role", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ...user, role: "FINANCE" }));
    await renderLoginTransition();

    expect(
      await screen.findByRole("button", { name: "Entrar" }),
    ).toBeOnTheScreen();
    expect(
      screen.queryByText("Sessão vencida. Entre novamente."),
    ).not.toBeOnTheScreen();
  });

  it("clears the expired-session notice after signing in again", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await renderWithProviders(
      <SessionProvider>
        <ExpiryProbe />
      </SessionProvider>,
    );
    expect(await screen.findByText("signed-out, expired")).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole("button", { name: "Start session" }),
    );

    expect(
      await screen.findByText("authenticated, not expired"),
    ).toBeOnTheScreen();
  });

  it("waits for current-user validation before attaching the restored token", async () => {
    let reply!: (response: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          reply = resolve;
        }),
    );
    await renderSession();

    expect(screen.getByText("restoring")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/api/v1/auth/me`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer original-token",
        }),
      }),
    );

    await act(async () => reply(jsonResponse(user)));
    expect(screen.getByText("authenticated")).toBeOnTheScreen();
  });

  it.each([
    jsonResponse({}, { status: 401 }),
    jsonResponse({ ...user, role: "FINANCE" }),
  ])("clears a rejected candidate without activating it", async (response) => {
    fetchMock.mockResolvedValueOnce(response);

    await renderSession();

    expect(await screen.findByText("signed-out")).toBeOnTheScreen();
    expect(clear).toHaveBeenCalledWith("distrilux.manager.session");
  });

  it("uses no network on offline restore and validates again on retry", async () => {
    setConnection(false);
    await renderSession();

    expect(await screen.findByText("offline")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();

    fetchMock.mockResolvedValueOnce(jsonResponse(user));
    await fireEvent.press(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("authenticated")).toBeOnTheScreen();
  });

  it("checks the current token again when returning to the foreground", async () => {
    const subscribe = jest.spyOn(AppState, "addEventListener");
    await restoreManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    const listener = subscribe.mock.calls.find(
      ([event]) => event === "change",
    )?.[1];
    expect(listener).toBeDefined();
    await act(async () => {
      listener?.("background");
      listener?.("active");
    });

    expect(await screen.findByText("signed-out")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it("attaches authorization to the API only, and keeps access after HTTP 503", async () => {
    await restoreManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 503 }));
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await expect(httpClient.get("/api/v1/manager-data")).rejects.toMatchObject({
      status: 503,
    });
    await httpClient.get("https://other.example.test/data");

    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe(
      "Bearer original-token",
    );
    expect(fetchMock.mock.calls[2][1].headers).not.toHaveProperty(
      "Authorization",
    );
    expect(screen.getByText("authenticated")).toBeOnTheScreen();
    expect(clear).not.toHaveBeenCalled();
  });

  it("does not invalidate the new session when an older 401 arrives", async () => {
    await restoreManager();
    let reply!: (response: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          reply = resolve;
        }),
    );
    const oldRequest = httpClient
      .get("/older")
      .catch((error: unknown) => error);
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await act(async () => {
      await expect(httpClient.get("/newer")).rejects.toMatchObject({
        status: 401,
      });
    });
    expect(screen.getByText("signed-out")).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole("button", { name: "Start session" }),
    );
    expect(await screen.findByText("authenticated")).toBeOnTheScreen();
    expect(write).toHaveBeenCalledWith(
      "distrilux.manager.session",
      "new-token",
      expect.anything(),
    );
    await act(async () => {
      reply(jsonResponse({}, { status: 401 }));
      await expect(oldRequest).resolves.toMatchObject({ status: 401 });
    });

    expect(screen.getByText("authenticated")).toBeOnTheScreen();
    expect(clear).toHaveBeenCalledTimes(1);
  });
});

describe("SessionProvider with a response it cannot read", () => {
  it.each([
    ["an HTML page", textResponse("<html>maintenance</html>")],
    ["an empty body", jsonResponse(null)],
    ["an unrelated JSON", jsonResponse({ status: "ok" })],
  ])("keeps the saved token on %s", async (_case, response) => {
    fetchMock.mockResolvedValueOnce(response);

    await renderSession();

    expect(await screen.findByText("unavailable")).toBeOnTheScreen();
    expect(clear).not.toHaveBeenCalled();
  });

  it("closes access for a role this app does not know", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ...user, role: "OWNER" }));

    await renderSession();

    expect(await screen.findByText("signed-out")).toBeOnTheScreen();
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it("keeps an open session on an answer it cannot read", async () => {
    const subscribe = jest.spyOn(AppState, "addEventListener");
    await restoreManager();
    fetchMock.mockResolvedValueOnce(textResponse("<html>maintenance</html>"));
    const listener = subscribe.mock.calls.find(
      ([event]) => event === "change",
    )?.[1];

    await act(async () => {
      listener?.("background");
      listener?.("active");
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByText("authenticated")).toBeOnTheScreen();
    expect(clear).not.toHaveBeenCalled();
  });

  it("says it is checking again while a retry is in flight", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 500 }));
    await renderSession();
    expect(await screen.findByText("unavailable")).toBeOnTheScreen();
    fetchMock.mockImplementationOnce(() => new Promise<never>(() => {}));

    await fireEvent.press(screen.getByRole("button", { name: "Retry" }));

    expect(screen.getByText("restoring")).toBeOnTheScreen();
  });
});

function pressButton(name: string) {
  return fireEvent.press(screen.getByRole("button", { name }));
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

describe("SessionProvider signing out", () => {
  it("erases the stored token at once and closes the session after the API answers", async () => {
    await restoreManager();
    const reply = holdNextResponse();

    await pressButton("End session");

    expect(clear).toHaveBeenCalledWith("distrilux.manager.session");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe(
      "Bearer original-token",
    );
    expect(screen.getByText("authenticated")).toBeOnTheScreen();

    await act(async () => reply(jsonResponse(null, { status: 204 })));
    expect(screen.getByText("signed-out")).toBeOnTheScreen();
  });

  it("overwrites the token with an empty value when it cannot delete it", async () => {
    await restoreManager();
    clear.mockRejectedValue(new Error("delete failed"));
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

    await pressButton("End session");

    expect(await screen.findByText("signed-out")).toBeOnTheScreen();
    expect(write).toHaveBeenCalledWith(
      "distrilux.manager.session",
      "",
      expect.anything(),
    );
  });

  it("does not complete sign-out while the token cannot be removed", async () => {
    await restoreManager();
    clear.mockRejectedValue(new Error("delete failed"));
    write.mockRejectedValue(new Error("write failed"));
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));

    await pressButton("End session");

    expect(await screen.findByText("sign-out-failed")).toBeOnTheScreen();
    expect(screen.queryByText("signed-out")).toBeNull();
    await expect(signingOut).resolves.toBeUndefined();

    clear.mockResolvedValue(undefined);
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));
    await pressButton("End session");

    expect(await screen.findByText("signed-out")).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe(
      "Bearer original-token",
    );
    expect(clear).toHaveBeenCalledTimes(2);
  });

  it("waits for the erase outcome when the logout itself answers 401", async () => {
    await restoreManager();
    let failDelete!: (reason: Error) => void;
    clear.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          failDelete = reject;
        }),
    );
    write.mockRejectedValue(new Error("write failed"));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await pressButton("End session");

    expect(screen.queryByText("signed-out")).toBeNull();
    await act(async () => {
      failDelete(new Error("delete failed"));
      await signingOut;
    });
    expect(screen.getByText("sign-out-failed")).toBeOnTheScreen();
  });

  it("signs out without the expired-session notice when the logout answers 401", async () => {
    await restoreManager();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await pressButton("End session");
    await act(async () => signingOut);

    expect(screen.getByText("signed-out")).toBeOnTheScreen();
    expect(screen.getByText("no expired notice")).toBeOnTheScreen();
    expect(clear).toHaveBeenCalledWith("distrilux.manager.session");
  });

  it.each([
    ["a 401", jsonResponse({}, { status: 401 })],
    ["another role", jsonResponse({ ...user, role: "FINANCE" })],
  ])(
    "stays failed when a foreground check answers %s",
    async (_case, response) => {
      const subscribe = jest.spyOn(AppState, "addEventListener");
      await restoreManager();
      clear.mockRejectedValue(new Error("delete failed"));
      write.mockRejectedValue(new Error("write failed"));
      fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));
      await pressButton("End session");
      await act(async () => signingOut);
      fetchMock.mockResolvedValueOnce(response);
      const foreground = subscribe.mock.calls.find(
        ([event]) => event === "change",
      )?.[1];

      await act(async () => {
        foreground?.("background");
        foreground?.("active");
      });

      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(screen.queryByText("signed-out")).toBeNull();
      expect(screen.getByText("sign-out-failed")).toBeOnTheScreen();
    },
  );

  it("leaves a newer session alone when an old sign-out settles late", async () => {
    await restoreManager();
    const reply = holdNextResponse();
    await pressButton("End session");
    expect(fetchMock).toHaveBeenCalledTimes(2);

    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await act(async () => {
      await expect(httpClient.get("/newer")).rejects.toMatchObject({
        status: 401,
      });
    });
    expect(screen.getByText("signed-out")).toBeOnTheScreen();
    await pressButton("Start session");
    expect(await screen.findByText("authenticated")).toBeOnTheScreen();

    await act(async () => {
      reply(jsonResponse({}, { status: 401 }));
      await signingOut;
    });

    expect(screen.getByText("authenticated")).toBeOnTheScreen();
    const newTokenWritten = write.mock.invocationCallOrder[0];
    expect(Math.max(...clear.mock.invocationCallOrder)).toBeLessThan(
      newTokenWritten,
    );
  });

  it("does nothing without a confirmed session", async () => {
    setConnection(false);
    await renderSession();
    expect(await screen.findByText("offline")).toBeOnTheScreen();

    await pressButton("End session");
    await act(async () => signingOut);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(screen.getByText("offline")).toBeOnTheScreen();
  });
});
