import { render, type RenderOptions } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { type Metrics, SafeAreaProvider } from "react-native-safe-area-context";

import { ThemeProvider } from "@/providers/theme-provider";
import type { ThemeScheme } from "@/styles/theme";

/**
 * Render with the application providers already mounted.
 *
 * Always use this helper instead of Testing Library's `render`: no test should
 * repeat the provider setup, and when a new provider enters the app it only has
 * to be added here.
 *
 * From Testing Library 14 on, `render` is async — always `await` it.
 */

/**
 * safe-area-context cannot measure the screen under Jest, and without initial
 * metrics it renders no children. These are iPhone 14 values.
 */
export const TEST_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

export function renderWithProviders(
  ui: ReactElement,
  {
    scheme,
    ...options
  }: Omit<RenderOptions, "wrapper"> & { scheme?: ThemeScheme } = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <SafeAreaProvider initialMetrics={TEST_METRICS}>
        <ThemeProvider scheme={scheme}>{children}</ThemeProvider>
      </SafeAreaProvider>
    ),
    ...options,
  });
}

export * from "@testing-library/react-native";
