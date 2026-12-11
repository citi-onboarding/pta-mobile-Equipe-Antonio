import * as SystemUI from "expo-system-ui";
import { router } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { useColorScheme } from "nativewind";
import { AccessibilityInfo } from "react-native";

import { themeVars, type ThemeScheme } from "@/styles/theme";
import { colors } from "@/styles/tokens";
import { setConnection } from "@test/mocks/connection";
import {
  queueChurnRiskResponse,
  queueDashboardResponses,
  storedFigures,
} from "@test/mocks/dashboard";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { manualAsync } from "@test/mocks/manual-async";
import { mockSecureStore } from "@test/mocks/secure-store";
import { act, fireEvent, screen, waitFor, within } from "@test/render";

jest.mock("@/styles/global.css", () => ({}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("nativewind", () => ({
  ...jest.requireActual<typeof import("nativewind")>("nativewind"),
  useColorScheme: jest.fn(),
}));

const fetchMock = mockFetch();
const { session, figures, appearance } = mockSecureStore();
const manager = {
  id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
  email: "manager@example.test",
  role: "MANAGER",
};

function reportDeviceScheme(colorScheme: ThemeScheme) {
  jest.mocked(useColorScheme).mockReturnValue({
    colorScheme,
    setColorScheme: jest.fn(),
    toggleColorScheme: jest.fn(),
  });
}

beforeEach(() => reportDeviceScheme("light"));

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function openWithSavedManager(me: object = manager) {
  session.value = "saved-manager-token";
  fetchMock.mockResolvedValueOnce(jsonResponse(me));
  queueDashboardResponses(fetchMock);
  const app = await renderRouter("./src/app");
  expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
  return app;
}

async function openMenu() {
  const opener = screen.queryByRole("button", { name: "Abrir menu" });
  expect(opener).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Abrir menu" }));
  return screen.getByLabelText("Menu");
}

async function chooseAppearance(label: "Sistema" | "Claro" | "Escuro") {
  await fireEvent.press(screen.getByRole("radio", { name: label }));
  expect(screen.getByRole("radio", { name: label })).toBeChecked();
}

function expectAppearance(scheme: ThemeScheme) {
  expect(
    screen.getByTestId("theme-root", { includeHiddenElements: true }).props
      .style,
  ).toBe(themeVars[scheme]);
  expect(SystemUI.setBackgroundColorAsync).toHaveBeenLastCalledWith(
    colors[scheme].surface,
  );
}

describe("authenticated manager presentation", () => {
  it("lists in the menu only the screens with portal data, not the example boards", async () => {
    await openWithSavedManager();
    const menu = within(await openMenu());

    expect(
      menu.getAllByRole("link").map((link) => link.props.accessibilityLabel),
    ).toEqual(["Painel", "Clientes em risco"]);
    for (const name of ["Pedidos", "Clientes", "Triagem", "Contratos"]) {
      expect(menu.queryByRole("link", { name })).toBeNull();
    }
  }, 90_000);
  it("keeps background controls inaccessible and identifies the active destination in the menu", async () => {
    const app = await openWithSavedManager();
    expect(screen.getAllByRole("image", { name: "DistriLux" })).toHaveLength(1);
    const menu = await openMenu();

    expect(menu).toHaveProp("accessibilityViewIsModal", true);
    expect(screen.queryByTestId("card-risk")).toBeNull();
    const links = within(menu);
    expect(links.getByRole("link", { name: "Painel" })).toBeSelected();
    queueChurnRiskResponse(fetchMock);
    await fireEvent.press(
      links.getByRole("link", { name: "Clientes em risco" }),
    );

    expect(
      await screen.findByText("Comercial Exemplo Trinta e Um"),
    ).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/churn-risk");
    expect(screen.queryByLabelText("Menu")).toBeNull();

    const riskMenu = within(await openMenu());
    expect(
      riskMenu.getByRole("link", { name: "Clientes em risco" }),
    ).toBeSelected();
    await fireEvent.press(riskMenu.getByRole("link", { name: "Painel" }));
    expect(app.getPathname()).toBe("/");
    expect(screen.getByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(router.canGoBack()).toBe(false);
  });

  it.each(["close control", "backdrop", "Android back"])(
    "dismisses the menu with the %s without changing the current destination",
    async (input) => {
      const app = await openWithSavedManager();
      const menu = await openMenu();

      if (input === "Android back") {
        await fireEvent(
          screen.getByTestId("manager-menu-modal"),
          "requestClose",
        );
      } else if (input === "backdrop") {
        await fireEvent.press(
          screen.getByTestId("manager-menu-backdrop", {
            includeHiddenElements: true,
          }),
        );
      } else {
        await fireEvent.press(
          within(menu).getByRole("button", { name: "Fechar menu" }),
        );
      }

      await waitFor(() => expect(screen.queryByLabelText("Menu")).toBeNull());
      expect(app.getPathname()).toBe("/");
      expect(
        screen.getByRole("button", { name: "Abrir menu" }),
      ).toBeOnTheScreen();
      expect(screen.getByTestId("card-risk")).toBeOnTheScreen();
    },
  );

  it("exposes the reduced-motion drawer controls without waiting for a transition", async () => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(true);
    await openWithSavedManager();

    const menu = within(await openMenu());

    expect(menu.getByRole("button", { name: "Fechar menu" })).toBeEnabled();
    expect(menu.getByRole("radio", { name: "Escuro" })).toBeChecked();
    expect(menu.getByRole("link", { name: "Painel" })).toBeSelected();
  });

  it("draws the contour and orbit backdrop, the TEMA caption and labeled theme options in the menu", async () => {
    await openWithSavedManager();
    const menu = within(await openMenu());
    const hidden = { includeHiddenElements: true };

    expect(menu.getByTestId("drawer-background", hidden)).toHaveProp(
      "pointerEvents",
      "none",
    );
    for (const id of ["drawer-contours", "drawer-node-curves"]) {
      expect(menu.getByTestId(id, hidden)).toBeOnTheScreen();
    }
    expect(menu.getByTestId("theme-caption", hidden)).toHaveTextContent("TEMA");
    for (const label of ["Sistema", "Claro", "Escuro"]) {
      expect(menu.getByText(label, hidden)).toBeOnTheScreen();
      expect(menu.getByRole("radio", { name: label })).toBeOnTheScreen();
    }
  }, 90_000);

  it("puts one light on each lower contour and no route between them", async () => {
    await openWithSavedManager();
    const menu = within(await openMenu());
    const hidden = { includeHiddenElements: true };

    for (const contour of [0, 1, 2]) {
      expect(
        menu.getByTestId(`drawer-light-${contour}`, hidden),
      ).toBeOnTheScreen();
    }
    expect(menu.queryByTestId("drawer-route", hidden)).toBeNull();
  }, 90_000);

  it("keeps the backdrop still with reduced motion", async () => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(true);
    await openWithSavedManager();
    const menu = within(await openMenu());

    expect(
      menu.getAllByTestId(/^drawer-light-\d$/, { includeHiddenElements: true }),
    ).toHaveLength(3);
    expect(
      menu.getByTestId("drawer-light-1", { includeHiddenElements: true }),
    ).toBeOnTheScreen();
  }, 90_000);

  it("protects the menu during offline recovery of saved figures", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-11-30T18:32:00.000Z"));
    session.value = "saved-manager-token";
    figures.value = JSON.stringify(storedFigures);
    setConnection(false);

    await renderRouter("./src/app");

    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    expect(
      screen.queryByRole("button", {
        name: "Abrir menu",
        includeHiddenElements: true,
      }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", {
        name: "Sair",
        includeHiddenElements: true,
      }),
    ).toBeNull();
  });
});

describe("manager appearance selection", () => {
  it("keeps a saved Sistema choice and follows the device on cold start", async () => {
    appearance.value = "system";
    reportDeviceScheme("light");

    await openWithSavedManager();

    await waitFor(() => expectAppearance("light"));
    await openMenu();
    expect(screen.getByRole("radio", { name: "Sistema" })).toBeChecked();
  });

  it("paints the native window with the saved appearance on cold start", async () => {
    appearance.value = "dark";

    await openWithSavedManager();

    await waitFor(() =>
      expect(SystemUI.setBackgroundColorAsync).toHaveBeenLastCalledWith(
        colors.dark.surface,
      ),
    );
    expectAppearance("dark");
  });
  it.each([
    ["dark", "Claro", "light"],
    ["light", "Escuro", "dark"],
  ] as const)(
    "opens dark, follows a %s system once Sistema is chosen, supports %s, and returns to Sistema",
    async (device, label, chosen) => {
      reportDeviceScheme(device);
      await openWithSavedManager();
      expectAppearance("dark");
      await openMenu();
      expect(screen.getByRole("radio", { name: "Escuro" })).toBeChecked();

      await chooseAppearance("Sistema");
      expectAppearance(device);
      await chooseAppearance(label);
      expectAppearance(chosen);
      await chooseAppearance("Sistema");
      expectAppearance(device);
    },
  );

  it("retains the chosen appearance through sign-out, relaunch and the next sign-in", async () => {
    const app = await openWithSavedManager();
    await openMenu();
    await chooseAppearance("Escuro");
    await waitFor(() => expect(appearance.value).toBe("dark"));

    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));
    await fireEvent.press(screen.getByRole("button", { name: "Gerência" }));
    await fireEvent.press(screen.getByRole("button", { name: "Sair" }));
    expect(await screen.findByLabelText("E-mail")).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/login");
    expectAppearance("dark");
    await app.unmount();

    await renderRouter("./src/app", { initialUrl: "/login" });
    expect(await screen.findByLabelText("E-mail")).toBeOnTheScreen();
    await waitFor(() => expectAppearance("dark"));

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: "new-manager-token", user: manager }),
    );
    queueDashboardResponses(fetchMock);
    await fireEvent.changeText(screen.getByLabelText("E-mail"), manager.email);
    await fireEvent.changeText(
      screen.getByLabelText("Senha"),
      "test-only password",
    );
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("R$ 184.500,00")).toBeOnTheScreen();
    await openMenu();
    expect(screen.getByRole("radio", { name: "Escuro" })).toBeChecked();
    expectAppearance("dark");
  });

  it.each(["missing", "invalid", "unreadable"])(
    "opens dark with a %s preference and keeps a choice usable when saving fails",
    async (stored) => {
      if (stored === "invalid") appearance.value = "sepia";
      if (stored === "unreadable")
        appearance.read.mockRejectedValue(new Error("Unreadable preference"));
      appearance.write.mockRejectedValue(
        new Error("Unable to save preference"),
      );

      await openWithSavedManager();
      expectAppearance("dark");
      await openMenu();
      expect(screen.getByRole("radio", { name: "Escuro" })).toBeChecked();
      await chooseAppearance("Claro");
      expectAppearance("light");
      await fireEvent.press(
        screen.getByRole("button", { name: "Fechar menu" }),
      );
      expect(screen.getByText("R$ 184.500,00")).toBeOnTheScreen();
    },
  );

  it("retains the latest choice when persistence of an earlier choice is delayed", async () => {
    const pending = manualAsync<void>().call(0);
    appearance.write.mockImplementationOnce(async (_key, value) => {
      await pending.promise;
      appearance.value = value;
    });
    await openWithSavedManager();
    await openMenu();

    await chooseAppearance("Escuro");
    await chooseAppearance("Claro");
    expectAppearance("light");

    await act(async () => pending.resolve(undefined));
    await waitFor(() => expect(appearance.value).toBe("light"));
  });
});

describe("shared board presentation", () => {
  // The example boards stay in the code, out of the menu, until they read the
  // portal; opened by their address they still say they are a simulation.
  it.each([
    ["orders", "/pedidos"],
    ["customers", "/clientes"],
    ["triage", "/triagem"],
    ["contracts", "/contratos"],
  ])(
    "identifies %s as a simulation in the header",
    async (_name, path) => {
      const app = await openWithSavedManager();

      await act(async () => router.push(path));
      await waitFor(() => expect(app.getPathname()).toBe(path));

      expect(await screen.findByText("Simulação")).toBeOnTheScreen();
    },
    90_000,
  );

  it("does not label the at-risk list read from the portal as a simulation", async () => {
    const app = await openWithSavedManager();
    queueChurnRiskResponse(fetchMock);

    await fireEvent.press(
      within(await openMenu()).getByRole("link", { name: "Clientes em risco" }),
    );
    await waitFor(() => expect(app.getPathname()).toBe("/churn-risk"));

    expect(
      await screen.findByText("Comercial Exemplo Trinta e Um"),
    ).toBeOnTheScreen();
    expect(screen.queryByText("Simulação")).toBeNull();
  }, 90_000);

  it("identifies a customer record as a simulation in the header", async () => {
    const app = await openWithSavedManager();
    await act(async () => router.push("/clientes"));
    await fireEvent.changeText(
      await screen.findByLabelText("Buscar cliente"),
      "Exemplo Pi",
    );
    const records = await screen.findAllByRole("button", {
      name: /^Abrir ficha de /,
    });

    await fireEvent.press(records[0]!);
    await waitFor(() => expect(app.getPathname()).toMatch(/^\/clientes\/.+/));

    expect(await screen.findByText("Simulação")).toBeOnTheScreen();
  }, 90_000);

  it("does not label the portal figures of the overview as a simulation", async () => {
    await openWithSavedManager();

    expect(screen.queryByText("Simulação")).toBeNull();
  }, 90_000);

  it("identifies the account by role without a personal name", async () => {
    // Even if the portal sent a name, the app shows neither it nor the e-mail
    // of the session. The name is invented, as in the example data.
    await openWithSavedManager({ ...manager, name: "Olga Barreto" });

    expect(screen.queryByLabelText("Gerência")).not.toBeNull();
    expect(screen.queryByText(/Olga|Barreto/)).toBeNull();
    expect(screen.queryByText(/manager@example\.test/)).toBeNull();
    expect(screen.queryByLabelText(/Olga|manager@example\.test/)).toBeNull();
  }, 90_000);
});
