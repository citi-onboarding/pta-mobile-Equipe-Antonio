import * as reanimated from "react-native-reanimated";

import { renderWithProviders, screen, waitFor } from "@test/render";

import { LoginScreen } from "../index";

const HIDDEN = { includeHiddenElements: true };
const getAnimatedStyle = (
  reanimated as unknown as {
    getAnimatedStyle: (element: unknown) => Record<string, unknown>;
  }
).getAnimatedStyle;

describe("sign-in logo", () => {
  it("shows the name with its glow first, then brings the mark in and centers the lockup", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    const word = screen.getByTestId("login-word", HIDDEN);
    const mark = screen.getByTestId("login-mark", HIDDEN);
    expect(getAnimatedStyle(mark).opacity).toBe(0);
    expect(JSON.stringify(getAnimatedStyle(word).transform)).not.toContain(
      '"translateX":0',
    );

    await waitFor(() => expect(getAnimatedStyle(mark).opacity).toBe(1), {
      timeout: 8000,
    });
    const [{ translateX }] = getAnimatedStyle(word).transform as {
      translateX: number;
    }[];
    expect(Math.abs(translateX)).toBe(0);
  }, 20000);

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
