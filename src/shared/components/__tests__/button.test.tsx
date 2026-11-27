import { classColor, pairsBelowAA, tokenColor } from "@test/contrast";
import { fireEvent, renderWithProviders, screen } from "@test/render";

import { Button, type ButtonVariant } from "../button";

describe("Button", () => {
  it("shows the label and fires onPress", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Save" onPress={onPress} testID="btn" />,
    );

    expect(screen.getByText("Save")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not fire onPress while disabled", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Save" onPress={onPress} disabled testID="btn" />,
    );

    fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId("btn")).toBeDisabled();
  });

  it("swaps the label for a spinner while loading", async () => {
    await renderWithProviders(<Button label="Save" loading testID="btn" />);

    expect(screen.queryByText("Save")).not.toBeOnTheScreen();
    expect(screen.getByTestId("btn-loading")).toBeOnTheScreen();
  });

  it("marks the button as busy while loading", async () => {
    await renderWithProviders(<Button label="Save" loading testID="btn" />);

    expect(screen.getByTestId("btn")).toBeBusy();
    expect(screen.getByTestId("btn")).toBeDisabled();
  });

  it("announces the accessibility label and keeps the visible label", async () => {
    await renderWithProviders(
      <Button label="Voltar" accessibilityLabel="Voltar para a tela inicial" />,
    );

    expect(
      screen.getByRole("button", { name: "Voltar para a tela inicial" }),
    ).toBeOnTheScreen();
    expect(screen.getByText("Voltar")).toBeOnTheScreen();
  });

  it("gives screen readers the accessibility hint", async () => {
    await renderWithProviders(
      <Button
        label="Tentar novamente"
        accessibilityHint="Carrega a lista de clientes em risco outra vez"
        testID="btn"
      />,
    );

    expect(screen.getByTestId("btn").props.accessibilityHint).toBe(
      "Carrega a lista de clientes em risco outra vez",
    );
  });

  describe("label contrast", () => {
    /** The surfaces a screen draws a button on. */
    const SURFACES = ["surface", "background"] as const;

    /**
     * The label, resting and pressed colors a variant renders, from its token
     * classes. A transparent container shows whatever surface is behind it.
     */
    async function renderedColors(variant: ButtonVariant) {
      await renderWithProviders(
        <Button label="Salvar" variant={variant} testID="btn" />,
      );
      const container = screen.getByTestId("btn").props.className;
      const resting = classColor(container, "bg-");
      return {
        label: classColor(screen.getByText("Salvar").props.className, "text-"),
        resting,
        pressed: classColor(container, "active:bg-") ?? resting,
      };
    }

    it.each(["primary", "secondary", "ghost"] as const)(
      "keeps the %s label at WCAG AA contrast, at rest and while pressed",
      async (variant) => {
        const { label, resting, pressed } = await renderedColors(variant);
        const behind = (fill: string | undefined) =>
          fill ? [fill] : SURFACES.map((surface) => tokenColor(surface)!);

        expect(label).toBeDefined();
        const pairs = [...behind(resting), ...behind(pressed)].map((fill) => ({
          label: variant,
          ink: label!,
          fill,
        }));

        expect(pairsBelowAA(pairs)).toEqual([]);
      },
    );

    it.each(["primary", "secondary"] as const)(
      "changes the %s fill while pressed, so the press shows",
      async (variant) => {
        const { resting, pressed } = await renderedColors(variant);

        expect(resting).toBeDefined();
        expect(pressed).not.toBe(resting);
      },
    );
  });
});
