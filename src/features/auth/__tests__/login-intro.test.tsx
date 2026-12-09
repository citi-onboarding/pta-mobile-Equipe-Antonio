import * as reanimated from "react-native-reanimated";

import { fireEvent, renderWithProviders, screen, waitFor } from "@test/render";

import { LoginScreen } from "../index";

const HIDDEN = { includeHiddenElements: true };
const getAnimatedStyle = (
  reanimated as unknown as {
    getAnimatedStyle: (element: unknown) => Record<string, unknown>;
  }
).getAnimatedStyle;

describe("sign-in opening sequence", () => {
  it("opens zoomed on the road with the form hidden, then settles", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    const form = screen.getByTestId("login-form", HIDDEN);
    const camera = screen.getByTestId("login-camera", HIDDEN);
    expect(getAnimatedStyle(form).opacity).toBe(0);
    expect(JSON.stringify(getAnimatedStyle(camera).transform)).not.toContain(
      '"scale":1}',
    );

    await waitFor(() => expect(getAnimatedStyle(form).opacity).toBe(1), {
      timeout: 8000,
    });
    expect(getAnimatedStyle(camera).transform).toEqual([{ scale: 1 }]);
    expect(
      screen.queryByRole("button", { name: "Pular abertura" }),
    ).not.toBeOnTheScreen();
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
    expect(
      screen.queryByRole("button", { name: "Pular abertura" }),
    ).not.toBeOnTheScreen();
  });
});
