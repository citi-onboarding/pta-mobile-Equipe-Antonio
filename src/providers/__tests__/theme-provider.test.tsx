import { useColorScheme } from "nativewind";
import type { ReactNode } from "react";
import { Text } from "react-native";

import { render, renderHook, screen } from "@test/render";

import { ThemeProvider } from "@/providers";
import { themeVars, type ThemeScheme } from "@/styles/theme";
import { colors, useTokens } from "@/styles/tokens";

jest.mock("nativewind", () => ({
  ...jest.requireActual<typeof import("nativewind")>("nativewind"),
  useColorScheme: jest.fn(),
}));

function reportDeviceScheme(colorScheme: ThemeScheme) {
  jest.mocked(useColorScheme).mockReturnValue({
    colorScheme,
    setColorScheme: jest.fn(),
    toggleColorScheme: jest.fn(),
  });
}

function tree(scheme?: ThemeScheme, content: ReactNode = <Text>content</Text>) {
  return <ThemeProvider scheme={scheme}>{content}</ThemeProvider>;
}

function rootStyle(): unknown {
  return screen.getByTestId("theme-root").props.style;
}

describe("DistriLux device appearance", () => {
  beforeEach(() => reportDeviceScheme("light"));

  it("reuses the root style for the same scheme and switches styles with the scheme", async () => {
    const view = await render(tree("dark"));
    const dark = rootStyle();
    expect(dark).toBe(themeVars.dark);

    await view.rerender(tree("dark"));
    expect(rootStyle()).toBe(dark);

    await view.rerender(tree("light"));
    expect(rootStyle()).toBe(themeVars.light);
    expect(rootStyle()).not.toBe(dark);
  });

  it("uses the root style for the current device scheme", async () => {
    reportDeviceScheme("dark");
    const view = await render(tree());
    expect(rootStyle()).toBe(themeVars.dark);

    reportDeviceScheme("light");
    await view.rerender(tree());
    expect(rootStyle()).toBe(themeVars.light);
  });

  it("returns the active palette for native color properties", async () => {
    reportDeviceScheme("dark");
    const { result, rerender } = await renderHook(useTokens);
    expect(result.current).toBe(colors.dark);

    reportDeviceScheme("light");
    await rerender(undefined);
    expect(result.current).toBe(colors.light);
  });

  it("uses the provider override for native color properties", async () => {
    const { result } = await renderHook(useTokens, {
      wrapper: ({ children }) => tree("dark", children),
    });

    expect(result.current).toBe(colors.dark);
  });
});
