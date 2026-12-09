import { AccessibilityInfo, type EmitterSubscription } from "react-native";
import * as reanimated from "react-native-reanimated";

import { classColor, contrast, pairsBelowAA, tokenColor } from "@test/contrast";
import { act, fireEvent, renderWithProviders, screen } from "@test/render";

import { colors } from "@/styles/tokens";

import { Button, type ButtonVariant } from "../button";

// Reanimated 4.7 types the web build of this helper as `(): void`; Jest runs the
// native build, which takes the component and returns its animated style.
const getAnimatedStyle = reanimated.getAnimatedStyle as unknown as (component: {
  props: Record<string, unknown>;
}) => { transform?: unknown };

const HIDDEN = { includeHiddenElements: true };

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

  describe.each(["light", "dark"] as const)("%s appearance", (scheme) => {
    const surfaces = [colors[scheme].surface, colors[scheme].surfaceRaised];

    async function renderVariant(variant: ButtonVariant) {
      await renderWithProviders(
        <Button label="Salvar" variant={variant} testID="btn" />,
        { scheme },
      );
      return {
        container: String(screen.getByTestId("btn").props.className),
        label: String(screen.getByText("Salvar").props.className),
      };
    }

    it.each([
      ["primary", "azul", "azul-hover", "on-azul"],
      ["secondary", "transparent", "surface-alt", "ink"],
      ["ghost", "transparent", null, "azul"],
    ] as const)(
      "keeps the %s brand label at WCAG AA contrast, at rest and while pressed",
      async (variant, fillRole, pressedRole, labelRole) => {
        const { container, label } = await renderVariant(variant);
        const ink = classColor(label, "text-", scheme);
        const resting = classColor(container, "bg-", scheme);
        const pressed = classColor(container, "active:bg-", scheme) ?? resting;
        const behind = (fill: string | undefined) => (fill ? [fill] : surfaces);

        expect(ink).toBeDefined();
        expect(
          pairsBelowAA(
            [...behind(resting), ...behind(pressed)].map((fill) => ({
              label: `${variant} in ${scheme}`,
              ink: ink!,
              fill,
            })),
          ),
        ).toEqual([]);
        expect(container.split(/\s+/)).toContain(`bg-${fillRole}`);
        expect(label.split(/\s+/)).toEqual(
          expect.arrayContaining([
            `text-${labelRole}`,
            "font-display",
            "text-base",
            "leading-5",
          ]),
        );
        if (pressedRole) {
          expect(container.split(/\s+/)).toContain(`active:bg-${pressedRole}`);
        }
      },
    );

    it.each(["primary", "secondary"] as const)(
      "changes the %s fill while pressed, so the press shows",
      async (variant) => {
        const { container } = await renderVariant(variant);
        const resting = classColor(container, "bg-", scheme);
        const pressed = classColor(container, "active:bg-", scheme);
        expect(pressed).toBeDefined();
        expect(resting ? [resting] : surfaces).not.toContain(pressed);
      },
    );

    it("outlines the secondary action at 3:1 or greater on both surfaces", async () => {
      const { container } = await renderVariant("secondary");
      const border = classColor(container, "border-", scheme);

      expect(container.split(/\s+/)).toContain("border-line-forte");
      expect(border).toBe(tokenColor("line-forte", scheme));
      for (const surface of surfaces) {
        expect(contrast(border!, surface)).toBeGreaterThanOrEqual(3);
      }
    });

    it.each(["primary", "secondary"] as const)(
      "uses the theme color for the %s loading indicator",
      async (variant) => {
        await renderWithProviders(
          <Button label="Salvar" variant={variant} loading testID="btn" />,
          { scheme },
        );

        expect(screen.getByTestId("btn-loading").props.color).toBe(
          variant === "primary" ? colors[scheme].onAzul : colors[scheme].azul,
        );
      },
    );
  });

  describe("press feedback", () => {
    function scale() {
      const surface = screen.getByTestId("btn-motion");
      const { transform } = getAnimatedStyle(surface);
      return Array.isArray(transform)
        ? (transform.find((part) => "scale" in part)?.scale ?? 1)
        : 1;
    }

    async function advanceAnimation(milliseconds: number) {
      await act(() => {
        jest.advanceTimersByTime(milliseconds);
      });
    }

    async function pressIn() {
      await fireEvent(screen.getByTestId("btn"), "pressIn");
      await advanceAnimation(175);
    }

    beforeEach(() => {
      jest.useFakeTimers();
      jest
        .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
        .mockResolvedValue(false);
    });

    afterEach(() => {
      jest.restoreAllMocks();
      jest.useRealTimers();
    });

    it("animates the enabled button to 0.96 and fires onPress once", async () => {
      const onPress = jest.fn();
      await renderWithProviders(
        <Button label="Salvar" onPress={onPress} testID="btn" />,
      );
      const button = screen.getByTestId("btn");
      expect(scale()).toBe(1);
      await fireEvent(button, "pressIn");
      await advanceAnimation(75);
      expect(scale()).toBeLessThan(1);
      expect(scale()).toBeGreaterThan(0.96);

      await advanceAnimation(100);
      expect(scale()).toBeCloseTo(0.96, 5);
      await fireEvent(button, "pressOut");
      await fireEvent.press(button);
      await advanceAnimation(175);
      expect(scale()).toBe(1);
      expect(onPress).toHaveBeenCalledTimes(1);
    });

    it("draws an inset ring while pressed, as the web does", async () => {
      await renderWithProviders(<Button label="Salvar" testID="btn" />);
      const ring = () =>
        getAnimatedStyle(screen.getByTestId("btn-ring", HIDDEN)) as {
          opacity?: number;
        };
      expect(ring().opacity).toBe(0);

      await pressIn();
      expect(ring().opacity).toBe(1);

      await fireEvent(screen.getByTestId("btn"), "pressOut");
      await advanceAnimation(250);
      expect(ring().opacity).toBe(0);
    });

    it("activates without scaling when reduced motion is enabled at mount", async () => {
      jest
        .mocked(AccessibilityInfo.isReduceMotionEnabled)
        .mockResolvedValue(true);
      const onPress = jest.fn();
      await renderWithProviders(
        <Button label="Salvar" onPress={onPress} testID="btn" />,
      );
      await pressIn();
      expect(scale()).toBe(1);
      await fireEvent.press(screen.getByTestId("btn"));
      expect(onPress).toHaveBeenCalledTimes(1);
    });

    it("stops scaling on the next press after reduced motion changes", async () => {
      await renderWithProviders(<Button label="Salvar" testID="btn" />);
      await pressIn();
      expect(scale()).toBeCloseTo(0.96, 5);
      await fireEvent(screen.getByTestId("btn"), "pressOut");
      await advanceAnimation(175);

      const addMotionListener: (
        event: "reduceMotionChanged",
        listener: (enabled: boolean) => void,
      ) => EmitterSubscription = AccessibilityInfo.addEventListener;
      const subscription = jest.mocked(addMotionListener).mock.lastCall;
      expect(subscription).toEqual([
        "reduceMotionChanged",
        expect.any(Function),
      ]);
      await act(() => subscription?.[1](true));
      await pressIn();
      expect(scale()).toBe(1);
    });

    it.each(["disabled", "loading"] as const)(
      "skips scaling and activation when %s",
      async (state) => {
        const onPress = jest.fn();
        await renderWithProviders(
          <Button
            label="Salvar"
            onPress={onPress}
            testID="btn"
            {...{ [state]: true }}
          />,
        );
        await pressIn();
        expect(scale()).toBe(1);
        await fireEvent.press(screen.getByTestId("btn"));
        expect(onPress).not.toHaveBeenCalled();
      },
    );
  });
});
