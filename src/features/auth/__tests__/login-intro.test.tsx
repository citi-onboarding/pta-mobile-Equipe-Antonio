import * as reanimated from "react-native-reanimated";

import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
} from "@test/render";

import { INTRO_MS, resetOpeningForTests } from "../components/login-intro";
import { LoginScreen } from "../index";

// The scene's endless frame callback has no UI thread under fake timers; the
// opening itself is a plain timing animation and runs on the fake clock.
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  ...jest.requireActual("react-native-reanimated"),
  useFrameCallback: () => ({
    setActive: jest.fn(),
    isActive: false,
    callbackId: -1,
  }),
}));

const HIDDEN = { includeHiddenElements: true };
const getAnimatedStyle = (
  reanimated as unknown as {
    getAnimatedStyle: (element: unknown) => Record<string, unknown>;
  }
).getAnimatedStyle;

/** Runs the whole opening on the fake clock instead of waiting six seconds. */
async function playOpening() {
  await act(async () => {
    jest.advanceTimersByTime(INTRO_MS + 100);
  });
}

describe("sign-in opening sequence", () => {
  beforeEach(() => {
    resetOpeningForTests();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("opens zoomed on the road with the form hidden, then settles", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    const form = screen.getByTestId("login-form", HIDDEN);
    const camera = screen.getByTestId("login-camera", HIDDEN);
    expect(getAnimatedStyle(form).opacity).toBe(0);
    expect(JSON.stringify(getAnimatedStyle(camera).transform)).not.toContain(
      '"scale":1}',
    );

    await playOpening();

    expect(getAnimatedStyle(form).opacity).toBe(1);
    expect(getAnimatedStyle(camera).transform).toEqual([{ scale: 1 }]);
    expect(
      screen.queryByRole("button", { name: "Pular abertura" }),
    ).not.toBeOnTheScreen();
  });

  it("keeps the invisible form away from the screen reader and from touch while it opens", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(screen.queryByLabelText("E-mail")).not.toBeOnTheScreen();
    expect(screen.getByLabelText("E-mail", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByTestId("login-form", HIDDEN).props.pointerEvents).toBe(
      "none",
    );

    await playOpening();

    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
    expect(screen.getByTestId("login-form").props.pointerEvents).not.toBe(
      "none",
    );
  });

  it("skips to the final state when asked", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    await fireEvent.press(
      screen.getByRole("button", { name: "Pular abertura" }),
    );
    await waitFor(() =>
      expect(
        getAnimatedStyle(screen.getByTestId("login-form", HIDDEN)).opacity,
      ).toBe(1),
    );
    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
    expect(
      screen.queryByRole("button", { name: "Pular abertura" }),
    ).not.toBeOnTheScreen();
  });

  it("plays the opening only once per app run, not again after signing out", async () => {
    const first = await renderWithProviders(
      <LoginScreen onSignIn={jest.fn()} />,
    );
    await playOpening();
    first.unmount();

    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(
      screen.queryByRole("button", { name: "Pular abertura" }),
    ).not.toBeOnTheScreen();
    expect(getAnimatedStyle(screen.getByTestId("login-form")).opacity).toBe(1);
    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
  });
});
