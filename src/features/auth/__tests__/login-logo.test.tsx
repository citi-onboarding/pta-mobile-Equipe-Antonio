import * as reanimated from "react-native-reanimated";

import { act, renderWithProviders, screen } from "@test/render";

import { INTRO_MS, resetOpeningForTests } from "../components/login-intro";
import { LoginScreen } from "../index";

// The scene's endless frame callback has no UI thread under fake timers; the
// logo moves with the opening, a plain timing animation on the fake clock.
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

describe("sign-in logo", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("shows the name with its glow first, then brings the mark in and centers the lockup", async () => {
    resetOpeningForTests();
    jest.useFakeTimers();
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    const word = screen.getByTestId("login-word", HIDDEN);
    const mark = screen.getByTestId("login-mark", HIDDEN);
    expect(getAnimatedStyle(mark).opacity).toBe(0);
    expect(JSON.stringify(getAnimatedStyle(word).transform)).not.toContain(
      '"translateX":0',
    );

    await act(async () => {
      jest.advanceTimersByTime(INTRO_MS + 100);
    });

    expect(getAnimatedStyle(mark).opacity).toBe(1);
    const [{ translateX }] = getAnimatedStyle(word).transform as {
      translateX: number;
    }[];
    expect(Math.abs(translateX)).toBe(0);
  });

  it("centres the name on the height of the mark", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    // Mark: y 8 to 56 in the artwork; name: y 8.48 to 36. Without the
    // tagline under it, the name must drop to the mark's middle line.
    const drop = 32 - (8.48 + 36) / 2;
    const transform = getAnimatedStyle(screen.getByTestId("login-word", HIDDEN))
      .transform as Record<string, number>[];
    const translateY = transform.find(
      (step) => "translateY" in step,
    )?.translateY;
    expect(translateY).toBeCloseTo(drop * (236 / 291), 3);
  });

  it("keeps a glow behind the name and a shine that runs across it", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(screen.getByTestId("login-glow", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByTestId("login-shine", HIDDEN)).toBeOnTheScreen();
  });

  it("keeps the logo readable as a single image", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(screen.getByRole("image", { name: "DistriLux" })).toBeOnTheScreen();
  });

  it("spaces the fields and the button apart", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    const body = screen.getByTestId("login-body", HIDDEN);
    expect(body.props.className).toContain("gap-6");
    expect(
      screen.getByTestId("login-fields", HIDDEN).props.className,
    ).toContain("gap-5");
  });
});
