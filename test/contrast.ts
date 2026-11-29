/**
 * WCAG 2 contrast checks against the design tokens (rule R6).
 *
 * Read the color utilities a component rendered and resolve their token
 * values in the given scheme before measuring contrast.
 */
import type { ThemeScheme } from "@/styles/theme";
import { colors } from "@/styles/tokens";

/** Legacy lookup for the feature classes that are still being migrated. */
function legacyTokenColor(path: string): string | undefined {
  const value = path
    .split(/[.-]/)
    .reduce<unknown>(
      (node, key) =>
        node !== null && typeof node === "object"
          ? (node as Record<string, unknown>)[key]
          : undefined,
      colors,
    );
  if (value !== null && typeof value === "object") {
    const fallback = (value as Record<string, unknown>).DEFAULT;
    return typeof fallback === "string" ? fallback : undefined;
  }
  return typeof value === "string" ? value : undefined;
}

/** Resolves a role like `surface-raised` or a fixed brand color. */
export function tokenColor(
  path: string,
  scheme: ThemeScheme = "light",
): string | undefined {
  const key = path.replace(/-([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  );
  const palette: Partial<Record<string, string>> = colors[scheme];
  const brand: Partial<Record<string, string>> = colors.brand;
  return palette[key] ?? brand[key] ?? legacyTokenColor(path);
}

/**
 * Finds the first matching utility that names a color in the given scheme.
 * Non-color utilities like `text-base` and `bg-transparent` are skipped.
 */
export function classColor(
  className: unknown,
  prefix: string,
  scheme: ThemeScheme = "light",
): string | undefined {
  return String(className ?? "")
    .split(/\s+/)
    .filter((item) => item.startsWith(prefix))
    .map((item) => tokenColor(item.slice(prefix.length), scheme))
    .find((value) => value !== undefined);
}

/** WCAG 2 relative luminance of a "#RRGGBB" color. */
function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG 2 contrast ratio between two "#RRGGBB" colors, from 1 to 21. */
export function contrast(first: string, second: string): number {
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

/** WCAG AA minimum for normal-size text (1.4.3). */
export const AA_TEXT = 4.5;

export type TextPair = { label: string; ink: string; fill: string };

/**
 * The pairs whose text falls below AA, each listed once, as
 * including the observed ratio. Expect `[]` when the text meets AA.
 */
export function pairsBelowAA(pairs: readonly TextPair[]): string[] {
  const failures = pairs
    .filter(({ ink, fill }) => contrast(ink, fill) < AA_TEXT)
    .map(
      ({ label, ink, fill }) =>
        `${label}: ${ink} on ${fill} ${contrast(ink, fill).toFixed(2)}:1`,
    );
  return [...new Set(failures)];
}
