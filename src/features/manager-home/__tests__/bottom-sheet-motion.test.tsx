import { Text } from "react-native";
import * as reanimated from "react-native-reanimated";

import { fireEvent, renderWithProviders, screen, waitFor } from "@test/render";

import { BottomSheet } from "../components/bottom-sheet";

const getAnimatedStyle = (
  reanimated as unknown as {
    getAnimatedStyle: (element: unknown) => Record<string, unknown>;
  }
).getAnimatedStyle;

describe("bottom sheet motion", () => {
  it("grows into place and fades in", async () => {
    await renderWithProviders(
      <BottomSheet title="Resumo" onClose={jest.fn()}>
        <Text>Conteúdo</Text>
      </BottomSheet>,
    );

    const sheet = screen.getByTestId("sheet-window");
    expect(getAnimatedStyle(sheet).opacity).toBe(0);

    await waitFor(() => expect(getAnimatedStyle(sheet).opacity).toBe(1), {
      timeout: 4000,
    });
    expect(getAnimatedStyle(sheet).transform).toEqual([
      { translateY: 0 },
      { scale: 1 },
    ]);
  });

  it("shrinks back before it tells the screen it closed", async () => {
    const onClose = jest.fn();
    await renderWithProviders(
      <BottomSheet title="Resumo" onClose={onClose}>
        <Text>Conteúdo</Text>
      </BottomSheet>,
    );
    await waitFor(() =>
      expect(getAnimatedStyle(screen.getByTestId("sheet-window")).opacity).toBe(
        1,
      ),
    );

    await fireEvent.press(screen.getByRole("button", { name: "Fechar" }));

    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1), {
      timeout: 4000,
    });
  });
});
