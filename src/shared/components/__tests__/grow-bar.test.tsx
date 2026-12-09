import { View } from "react-native";
import * as reanimated from "react-native-reanimated";

import { renderWithProviders, screen } from "@test/render";

import { GrowBar } from "../grow-bar";

// The jest helper ships without a usable type signature.
const getAnimatedStyle = (
  reanimated as unknown as {
    getAnimatedStyle: (element: unknown) => { transform: unknown };
  }
).getAnimatedStyle;

describe("GrowBar", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("starts collapsed at its left edge and grows to full width", async () => {
    await renderWithProviders(
      <GrowBar testID="bar">
        <View testID="inside" />
      </GrowBar>,
    );

    expect(screen.getByTestId("inside")).toBeOnTheScreen();
    const bar = screen.getByTestId("bar");
    expect(getAnimatedStyle(bar).transform).toEqual([{ scaleX: 0 }]);

    jest.advanceTimersByTime(1000);

    expect(getAnimatedStyle(bar).transform).toEqual([{ scaleX: 1 }]);
  });
});
