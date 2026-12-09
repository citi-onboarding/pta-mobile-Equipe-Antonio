import { Text } from "react-native";

import { renderWithProviders, screen } from "@test/render";

import { FadeInView } from "../fade-in-view";

describe("FadeInView", () => {
  it("renders its children inside a view that fades in on mount", async () => {
    await renderWithProviders(
      <FadeInView testID="fade">
        <Text>Conteúdo</Text>
      </FadeInView>,
    );

    expect(screen.getByText("Conteúdo")).toBeTruthy();
    const entering = screen.getByTestId("fade").props.entering;
    expect(entering).toBeDefined();
  });

  it("follows the system reduced-motion setting", async () => {
    await renderWithProviders(
      <FadeInView testID="fade">
        <Text>Conteúdo</Text>
      </FadeInView>,
    );

    const entering = screen.getByTestId("fade").props.entering;
    expect(entering.getReduceMotion()).toBe("system");
  });
});
