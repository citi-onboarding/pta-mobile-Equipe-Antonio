import { router } from "expo-router";
import {
  act,
  fireEvent,
  renderRouter,
  screen,
  within,
} from "expo-router/testing-library";

import { env } from "@/config/env";
import { httpClient } from "@/services/http";
import {
  queueChurnRiskResponse,
  queueDashboardResponses,
  queueNoticeResponseOnce,
} from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { mockSecureStore } from "@test/mocks/secure-store";
import { waitFor } from "@test/render";

/**
 * The home screen and the at-risk list live in two features that may not
 * import each other (R2), so their agreement is checked here, through the
 * real routes (design D8).
 *
 * The root layout mounts `AppProviders`, whose `SafeAreaProvider` renders
 * nothing under Jest without window metrics; the library's own mock supplies
 * them, faking only the native module.
 */
// The layout imports the Tailwind stylesheet for NativeWind; Jest cannot
// parse CSS, and no assertion here depends on it.
jest.mock("@/styles/global.css", () => ({}));

jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const fetchMock = mockFetch();
const { session } = mockSecureStore();
const { read: readToken, clear: clearToken } = session;
const BACK = "Voltar ao Painel";
const COUNTS = /^\d+ alto · \d+ médio$/;
const manager = {
  id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
  email: "manager@example.test",
  role: "MANAGER",
};

beforeEach(() => {
  session.value = "churn-risk-manager-token";
  fetchMock.mockResolvedValueOnce(jsonResponse(manager));
});

async function openFrom(initialUrl: string) {
  if (initialUrl === "/") {
    queueDashboardResponses(fetchMock);
    queueNoticeResponseOnce(fetchMock);
  } else {
    queueChurnRiskResponse(fetchMock);
  }
  const rendered = await renderRouter("./src/app", { initialUrl });
  if (initialUrl === "/") {
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  }
  return { pathname: () => rendered.getPathname() };
}

afterEach(() => {
  // `renderRouter` switches to fake timers; give the next suite real ones.
  jest.useRealTimers();
});

describe("navigation between the home screen and the at-risk list", () => {
  it("opens the list from the risk indicator with the counts it showed", async () => {
    const app = await openFrom("/");
    const riskIndicator = await screen.findByTestId("card-risk");
    const indicatorCounts =
      within(riskIndicator).getByText(COUNTS).props.children;

    await fireEvent.press(riskIndicator);

    expect(
      await screen.findByText("Comercial Exemplo Trinta e Um"),
    ).toBeOnTheScreen();
    expect(app.pathname()).toBe("/churn-risk");
    expect(screen.getByText(new RegExp(indicatorCounts))).toBeOnTheScreen();
    // The redesigned board serves the real reading too.
    expect(
      screen.getByRole("radio", { name: "Por vendedor" }),
    ).toBeOnTheScreen();
    expect(
      screen.getAllByRole("button", { name: /^Falar com .* sobre / }).length,
    ).toBeGreaterThan(0);
  });

  it("keeps the update time of the home screen after going back", async () => {
    await openFrom("/");
    const card = await screen.findByTestId("card-risk");
    jest.setSystemTime(new Date(2030, 0, 1, 9, 0));
    const before = screen.getByText(/atualizado/).props.children;

    await fireEvent.press(card);
    await screen.findByText("Comercial Exemplo Trinta e Um");
    jest.setSystemTime(new Date(2030, 0, 1, 11, 30));
    await act(async () => {
      router.back();
    });

    expect((await screen.findByText(/atualizado/)).props.children).toBe(before);
  });

  it("returns to the home screen from the back button", async () => {
    const app = await openFrom("/");
    await fireEvent.press(await screen.findByTestId("card-risk"));
    await screen.findByText("Comercial Exemplo Trinta e Um");

    await fireEvent.press(screen.getByRole("button", { name: BACK }));

    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(screen.getAllByTestId(/^card-/)).toHaveLength(3);
    // Back pops the list instead of stacking a second home screen on it.
    expect(router.canGoBack()).toBe(false);
  });

  it("returns to the home screen with the platform's back navigation", async () => {
    const app = await openFrom("/");
    await fireEvent.press(await screen.findByTestId("card-risk"));
    await screen.findByText("Comercial Exemplo Trinta e Um");

    // The same navigation action the Android back button and the browser's
    // back dispatch; the hardware button itself is checked by hand.
    await act(async () => {
      router.back();
    });

    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
  });

  it("goes to the home screen from the back button when opened directly", async () => {
    const app = await openFrom("/churn-risk");
    await screen.findByText("Comercial Exemplo Trinta e Um");

    await fireEvent.press(screen.getByRole("button", { name: BACK }));

    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
  });
});

describe("manager access to the at-risk list", () => {
  it("redirects a signed-out deep link to login before rendering customers", async () => {
    readToken.mockResolvedValue(null);
    const app = await openFrom("/churn-risk");

    expect(screen.queryByText("Comercial Exemplo Trinta e Um")).toBeNull();
    await waitFor(() => expect(app.pathname()).toBe("/login"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("holds a direct link until the saved token is confirmed as manager", async () => {
    let approveSession!: (response: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockReset().mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          approveSession = resolve;
        }),
    );
    const app = await openFrom("/churn-risk");

    expect(screen.queryByText("Comercial Exemplo Trinta e Um")).toBeNull();
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        `${env.apiBaseUrl}/api/v1/auth/me`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer churn-risk-manager-token",
          }),
        }),
      ),
    );
    await act(async () => approveSession(jsonResponse(manager)));

    expect(
      await screen.findByText("Comercial Exemplo Trinta e Um"),
    ).toBeOnTheScreen();
    expect(app.pathname()).toBe("/churn-risk");
  });

  it("does not reopen the at-risk list from history after expiry", async () => {
    const app = await openFrom("/");
    await fireEvent.press(await screen.findByTestId("card-risk"));
    expect(
      await screen.findByText("Comercial Exemplo Trinta e Um"),
    ).toBeOnTheScreen();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await act(async () => {
      await expect(httpClient.get("/api/v1/auth/me")).rejects.toMatchObject({
        status: 401,
      });
    });

    await waitFor(() => expect(app.pathname()).toBe("/login"));
    expect(screen.queryByText("Comercial Exemplo Trinta e Um")).toBeNull();
    expect(clearToken).toHaveBeenCalledWith("distrilux.manager.session");

    if (router.canGoBack()) await act(async () => router.back());
    await waitFor(() => expect(app.pathname()).toBe("/login"));
    expect(screen.queryByText("Comercial Exemplo Trinta e Um")).toBeNull();
  });
});
