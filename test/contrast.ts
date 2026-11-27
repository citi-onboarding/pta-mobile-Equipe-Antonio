/**
 * WCAG 2 contrast checks against the design tokens (rule R6).
 *
 * Components take colors through utility classes (`bg-brand-dark`,
 * `text-ink-inverse`), so a test reads the classes a component rendered,
 * resolves them to the token values and measures the contrast between them.
 */
import { colors } from "@/styles/tokens";

/** Walks the color tokens, e.g. "risk.high.soft"; a group yields its DEFAULT. */
export function tokenColor(path: string): string | undefined {
  const value = path
    .split(".")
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

/**
 * The token color named by the first class with the given prefix that names a
 * color token, e.g. `classColor("bg-brand active:bg-brand-dark", "active:bg-")`
 * → the value of `brand.dark`. Classes with the prefix that name no color
 * (`text-base`, `bg-transparent`) are skipped; undefined when none is left.
 */
export function classColor(
  className: unknown,
  prefix: string,
): string | undefined {
  return String(className ?? "")
    .split(/\s+/)
    .filter((item) => item.startsWith(prefix))
    .map((item) => tokenColor(item.slice(prefix.length).replaceAll("-", ".")))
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
 * "Voltar: #4684C0 on #F5F5F5 3.62:1". Expect `[]`: a failure names every
 * pair that broke and by how much.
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
