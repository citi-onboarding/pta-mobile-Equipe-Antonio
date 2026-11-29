import { vars } from "nativewind";
import { createContext } from "react";

import tokens from "./tokens.json";

export type ThemeScheme = "light" | "dark";

export const ThemeSchemeContext = createContext<ThemeScheme | undefined>(
  undefined,
);

function toCssVariables(
  colors: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(colors).map(([key, value]) => {
      const name = key.replace(
        /[A-Z]/g,
        (letter) => `-${letter.toLowerCase()}`,
      );
      return [`--${name}`, value];
    }),
  );
}

// NativeWind compares variable styles by identity. Reuse them across renders.
export const themeVars = {
  light: vars(toCssVariables(tokens.colors.light)),
  dark: vars(toCssVariables(tokens.colors.dark)),
};
