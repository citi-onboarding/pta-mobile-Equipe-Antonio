import type { ComponentType } from "react";
import { View } from "react-native";

import { AA_TEXT, classColor, contrast } from "@test/contrast";
import {
  isHiddenFromAccessibility,
  renderWithProviders,
  screen,
  within,
} from "@test/render";

import { colors } from "@/styles/tokens";

const circle = "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z";
const tones = [
  ["ok", "Ativo", circle, "M8 12l2.5 2.5L16 9"],
  ["warn", "Atenção", circle, "M12 7.5v5M12 16.5h0"],
  ["bad", "Bloqueado", "M12 3 22 20.5H2Z", "M12 9.5v4.5M12 17.5h0"],
] as const;
type Tone = (typeof tones)[number][0];

const { StatusChip, StatusIcon } = jest.requireActual<{
  StatusChip?: ComponentType<{ tone: Tone; label: string; testID: string }>;
  StatusIcon?: ComponentType<{ tone: Tone }>;
}>("@/shared/components");

describe.each(["light", "dark"] as const)(
  "StatusChip in %s appearance",
  (scheme) => {
    it.each(tones)(
      "draws the %s tone with readable text and the expected icon shape",
      async (tone, label, outline, mark) => {
        await renderWithProviders(
          StatusChip ? (
            <StatusChip testID="chip" tone={tone} label={label} />
          ) : (
            <View />
          ),
          { scheme },
        );

        expect(screen.queryByTestId("chip")).toBeOnTheScreen();
        const chip = screen.getByTestId("chip");
        const text = within(chip).getByText(label);
        expect(chip).toHaveAccessibleName(label);
        expect(chip.props.className.split(/\s+/)).toEqual(
          expect.arrayContaining([`bg-${tone}-bg`, "min-h-[26px]"]),
        );
        expect(text.props.className.split(/\s+/)).toContain(`text-${tone}`);
        expect(text.props.numberOfLines).toBeUndefined();

        const ink = classColor(text.props.className, "text-", scheme);
        const fill = classColor(chip.props.className, "bg-", scheme);
        expect(ink).toBeDefined();
        expect(fill).toBeDefined();
        expect(contrast(ink!, fill!)).toBeGreaterThanOrEqual(AA_TEXT);

        const icon = within(chip).getByTestId(`status-chip-icon-${tone}`, {
          includeHiddenElements: true,
        });
        expect(icon.props.color).toBe(colors[scheme][tone]);
        expect(
          icon
            .queryAll((node) => node.type === "RNSVGPath")
            .map((path) => path.props.d),
        ).toEqual([outline, mark]);
        expect(isHiddenFromAccessibility(icon)).toBe(true);
      },
    );
  },
);

it("exposes a decorative caution icon for notices", async () => {
  await renderWithProviders(StatusIcon ? <StatusIcon tone="warn" /> : <View />);

  const icon = screen.queryByTestId("status-chip-icon-warn", {
    includeHiddenElements: true,
  });
  expect(icon).toBeOnTheScreen();
  expect(isHiddenFromAccessibility(icon)).toBe(true);
});
