import tokens from "@/styles/tokens.json";

function luminance(hex: string) {
  const channels = hex
    .match(/[\da-f]{2}/gi)
    ?.map((channel) => Number.parseInt(channel, 16) / 255);
  if (!channels || channels.length !== 3) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground: string, background: string) {
  const values = [luminance(foreground), luminance(background)].sort(
    (left, right) => right - left,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe.each(["light", "dark"] as const)(
  "notice text contrast in %s mode",
  (scheme) => {
    const palette = tokens.colors[scheme];
    const pairs = [
      ["primary text on page surface", palette.ink, palette.surface],
      ["secondary text on page surface", palette.inkMuted, palette.surface],
      ["caution text on page surface", palette.warn, palette.surface],
      ["warning text on warning background", palette.warn, palette.warnBg],
      ["overdue text on overdue background", palette.bad, palette.badBg],
    ] as const;

    it.each(pairs)(
      "keeps %s at WCAG AA contrast",
      (_label, foreground, background) => {
        expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(
          4.5,
        );
      },
    );
  },
);
