import { useColorScheme } from "nativewind";
import type { ReactNode } from "react";
import { View } from "react-native";

import {
  ThemeSchemeContext,
  themeVars,
  type ThemeScheme,
} from "@/styles/theme";

export function ThemeProvider({
  children,
  scheme,
}: {
  children: ReactNode;
  scheme?: ThemeScheme;
}) {
  const { colorScheme } = useColorScheme();
  const activeScheme = scheme ?? colorScheme ?? "light";

  return (
    <ThemeSchemeContext.Provider value={activeScheme}>
      <View
        testID="theme-root"
        className="flex-1"
        style={themeVars[activeScheme]}
      >
        {children}
      </View>
    </ThemeSchemeContext.Provider>
  );
}
