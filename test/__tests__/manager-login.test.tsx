import * as SecureStore from "expo-secure-store";
import { renderRouter } from "expo-router/testing-library";
import { AccessibilityInfo } from "react-native";

import { env } from "@/config/env";
import { queueDashboardResponses } from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { mockSecureStore } from "@test/mocks/secure-store";
import { act, fireEvent, screen, waitFor } from "@test/render";

jest.mock("@/styles/global.css", () => ({}));

jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const fetchMock = mockFetch();
const { session } = mockSecureStore();
const loginUrl = `${env.apiBaseUrl}/api/v1/auth/login`;
const credentials = {
  email: "manager@example.test",
  password: "  test-only password  ",
};

function loginResponse(role: string) {
  return jsonResponse({
    token: "test-session",
    user: {
      id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
      email: credentials.email,
      role,
    },
  });
}

async function openApp(initialUrl = "/") {
  const app = await renderRouter("./src/app", { initialUrl });
  return { pathname: () => app.getPathname() };
}

async function fillCredentials(email = credentials.email) {
  const emailField = screen.getByLabelText("E-mail");
  const passwordField = screen.getByLabelText("Senha");
  expect(passwordField).toHaveProp("secureTextEntry", true);

  await fireEvent.changeText(emailField, email);
  await fireEvent.changeText(passwordField, credentials.password);
}

afterEach(() => {
  jest.useRealTimers();
});

describe("manager sign-in", () => {
  it("shows and hides the typed password on request", async () => {
    await openApp();
    const password = screen.getByLabelText("Senha");
    await fireEvent.changeText(password, "test-only password");
    expect(password).toHaveProp("secureTextEntry", true);

    await fireEvent.press(
      screen.getByRole("button", { name: "Mostrar senha" }),
    );
    expect(screen.getByLabelText("Senha")).toHaveProp("secureTextEntry", false);
    expect(screen.getByLabelText("Senha")).toHaveProp(
      "value",
      "test-only password",
    );

    await fireEvent.press(
      screen.getByRole("button", { name: "Ocultar senha" }),
    );
    expect(screen.getByLabelText("Senha")).toHaveProp("secureTextEntry", true);
  });

  it("opens sign-in when the manager home is reached without a session", async () => {
    const app = await openApp();

    expect(app.pathname()).toBe("/login");
    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  }, 90_000);

  it("submits the original password once and opens the manager home", async () => {
    let reply!: (response: ReturnType<typeof loginResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof loginResponse>>((resolve) => {
          reply = resolve;
        }),
    );

    const app = await openApp("/login");
    await fillCredentials();

    const submit = screen.getByRole("button", { name: "Entrar" });
    await fireEvent.press(submit);
    expect(submit).toBeDisabled();
    await fireEvent.press(submit);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      loginUrl,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    );
    expect(app.pathname()).toBe("/login");

    queueDashboardResponses(fetchMock);
    await act(async () => reply(loginResponse("MANAGER")));

    await waitFor(() => expect(app.pathname()).toBe("/"));
    expect(await screen.findByText("Risco de perda")).toBeOnTheScreen();
    expect(session.write).toHaveBeenCalledTimes(1);
    expect(session.write).toHaveBeenCalledWith(
      "distrilux.manager.session",
      "test-session",
      { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
    );
  });

  it.each(["SELLER", "FINANCE", "ADMIN"])(
    "denies %s even when the portal accepts the credentials",
    async (role) => {
      fetchMock.mockResolvedValueOnce(loginResponse(role));
      const app = await openApp("/login");
      await fillCredentials();
      await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

      expect(
        await screen.findByText("O app é exclusivo da gerência"),
      ).toBeOnTheScreen();
      expect(app.pathname()).toBe("/login");
      expect(screen.queryByText("Risco de perda")).toBeNull();
      expect(session.write).not.toHaveBeenCalled();
      expect(screen.getByLabelText("E-mail")).toHaveProp("value", "");
      expect(screen.getByLabelText("Senha")).toHaveProp("value", "");
    },
  );

  it("shows the shared error for invalid credentials and permits retry", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    const app = await openApp("/login");
    await fillCredentials();
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByText("E-mail ou senha incorretos"),
    ).toBeOnTheScreen();
    expect(app.pathname()).toBe("/login");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("has the screen reader say the sign-in error", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    await openApp("/login");
    await fillCredentials();

    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByText("E-mail ou senha incorretos");

    expect(announce).toHaveBeenCalledWith("E-mail ou senha incorretos");
    expect(screen.getByText("E-mail ou senha incorretos")).not.toHaveProp(
      "accessibilityLiveRegion",
    );
  });

  it("says the same field error again on a new attempt", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    announce.mockClear();
    await openApp("/login");
    const submit = screen.getByRole("button", { name: "Entrar" });

    await fireEvent.press(submit);
    await fireEvent.press(submit);

    expect(announce).toHaveBeenCalledTimes(2);
  });

  it("shows field feedback when required credentials are blank", async () => {
    const app = await openApp("/login");
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/login");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps sign-in available after a network error", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));
    const app = await openApp("/login");
    await fillCredentials();
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/login");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("shows field feedback without calling the API for a malformed email", async () => {
    const app = await openApp("/login");
    await fillCredentials("not-an-email");
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/login");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["bad input", 400],
    ["throttled sign-in", 429],
    ["server unavailable", 503],
    ["malformed success", 200],
  ])("provides accessible feedback for %s", async (_label, status) => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status }));

    const app = await openApp("/login");
    await fillCredentials();
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/login");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
