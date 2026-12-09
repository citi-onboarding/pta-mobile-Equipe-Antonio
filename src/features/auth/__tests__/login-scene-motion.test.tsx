import { fireEvent, renderWithProviders, screen } from "@test/render";

import { LoginScreen } from "../index";

const HIDDEN = { includeHiddenElements: true };

describe("login scene motion", () => {
  it("draws the city, the road, the truck and its wheels as separate moving parts", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    for (const id of [
      "scene-far",
      "scene-near",
      "scene-road",
      "scene-truck",
      "scene-wheel-front",
      "scene-wheel-middle",
      "scene-wheel-rear",
    ]) {
      expect(screen.getByTestId(id, HIDDEN)).toBeOnTheScreen();
    }
  });

  it("draws a city with lit windows, a glass tower and a warehouse with loading doors", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    for (const id of [
      "city-windows",
      "city-glass",
      "city-warehouse",
      "scene-lanes",
    ]) {
      expect(screen.getByTestId(id, HIDDEN)).toBeOnTheScreen();
    }
  });

  it("draws the DistriLux truck: ribbed trailer with the logo, blue cab, headlight and a guardrail beside the road", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    for (const id of [
      "truck-trailer",
      "truck-logo",
      "truck-cab",
      "truck-beam",
      "scene-roadside",
    ]) {
      expect(screen.getByTestId(id, HIDDEN)).toBeOnTheScreen();
    }
  });

  it("offers to pause and resume the animation", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    await fireEvent.press(
      screen.getByRole("button", { name: "Pausar animação" }),
    );

    expect(
      screen.getByRole("button", { name: "Retomar animação" }),
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Retomar animação" }),
    );
    expect(
      screen.getByRole("button", { name: "Pausar animação" }),
    ).toBeOnTheScreen();
  });

  it("keeps the scene itself out of the accessibility tree", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(screen.queryByTestId("scene-far")).not.toBeOnTheScreen();
  });
});
