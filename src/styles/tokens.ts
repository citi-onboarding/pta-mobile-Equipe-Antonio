/**
 * Design tokens — the single source of truth (rule R6).
 *
 * The values live in `tokens.json` because two worlds consume them:
 * `tailwind.config.js` (CommonJS, build time) and the application code
 * (TypeScript). JSON avoids duplicating the values in two formats.
 *
 * Prefer utility classes such as `bg-surface` and `text-ink-muted`. Use
 * `useTokens` for native APIs and props that do not accept className.
 */
import { useColorScheme } from "nativewind";
import { useContext } from "react";

import { ThemeSchemeContext } from "./theme";
import tokens from "./tokens.json";

export const { colors, fontFamily, radius } = tokens;

export type Colors = typeof colors;
export type FontFamily = typeof fontFamily;

export function useTokens() {
  const scheme = useContext(ThemeSchemeContext);
  const { colorScheme } = useColorScheme();
  return colors[scheme ?? colorScheme ?? "light"];
}

export default tokens;

/** The colors of the sign-in city, for the scheme in force. */
export function useSceneTokens() {
  const scheme = useContext(ThemeSchemeContext);
  const { colorScheme } = useColorScheme();
  return tokens.scene[scheme ?? colorScheme ?? "light"];
}
