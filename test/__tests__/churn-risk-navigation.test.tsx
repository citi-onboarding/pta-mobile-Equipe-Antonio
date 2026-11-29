import {
  act,
  fireEvent,
  renderRouter,
  screen,
  within,
} from "expo-router/testing-library";

import { router } from "expo-router";

import RootLayout from "@/app/_layout";
import ChurnRiskRoute from "@/app/churn-risk";
import Index from "@/app/index";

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

const ROUTES = {
  _layout: RootLayout,
  index: Index,
  "churn-risk": ChurnRiskRoute,
};

const BACK = "Voltar para a tela inicial";
const COUNTS = /^\d+ alto · \d+ médio$/;

/**
 * `renderRouter` calls Testing Library's `render`, which is async from version
 * 14 on, without awaiting it: the object it returns is the pending render with
 * the router helpers attached. Await the render, keep the helpers.
 */
async function openFrom(initialUrl: string) {
  const rendered = renderRouter(ROUTES, { initialUrl });
  await (rendered as unknown as Promise<unknown>);
  // The home screen has one header per section; the list has one.
  await screen.findAllByRole("header");
  return { pathname: () => rendered.getPathname() };
}

afterEach(() => {
  // `renderRouter` switches to fake timers; give the next suite real ones.
  jest.useRealTimers();
});

describe("navigation between the home screen and the at-risk list", () => {
  it("opens the list from the risk indicator with the counts it showed", async () => {
    const app = await openFrom("/");
    const indicatorCounts = within(screen.getByTestId("card-risk")).getByText(
      COUNTS,
    ).props.children;

    await fireEvent.press(screen.getByTestId("card-risk"));

    expect(await screen.findByText("Construtora Exemplo")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/churn-risk");
    expect(screen.getByText(indicatorCounts)).toBeOnTheScreen();
  });

  it("returns to the home screen from the back button", async () => {
    const app = await openFrom("/");
    await fireEvent.press(screen.getByTestId("card-risk"));
    await screen.findByText("Construtora Exemplo");

    await fireEvent.press(screen.getByRole("button", { name: BACK }));

    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
    expect(screen.getAllByTestId(/^card-/)).toHaveLength(4);
    // Back pops the list instead of stacking a second home screen on it.
    expect(router.canGoBack()).toBe(false);
  });

  it("returns to the home screen with the platform's back navigation", async () => {
    const app = await openFrom("/");
    await fireEvent.press(screen.getByTestId("card-risk"));
    await screen.findByText("Construtora Exemplo");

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
    await screen.findByText("Construtora Exemplo");

    await fireEvent.press(screen.getByRole("button", { name: BACK }));

    expect(await screen.findByText("Hoje")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/");
  });
});
