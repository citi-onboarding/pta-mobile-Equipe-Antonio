import { useColorScheme } from "nativewind";
import type { ComponentType, ReactNode } from "react";
import { Text } from "react-native";

import { render, renderHook, screen } from "@test/render";

import { colors } from "@/styles/tokens";

jest.mock("nativewind", () => ({
  ...jest.requireActual<typeof import("nativewind")>("nativewind"),
  useColorScheme: jest.fn(),
}));

type Scheme = "light" | "dark";

const { ThemeProvider } = jest.requireActual<{
  ThemeProvider?: ComponentType<{ children: ReactNode; scheme?: Scheme }>;
}>("@/providers");
const { useTokens = () => undefined } = jest.requireActual<{
  useTokens?: () => (typeof colors)[Scheme];
}>("@/styles/tokens");

function reportDeviceScheme(colorScheme: Scheme) {
  jest.mocked(useColorScheme).mockReturnValue({
    colorScheme,
    setColorScheme: jest.fn(),
    toggleColorScheme: jest.fn(),
  });
}

function tree(scheme?: Scheme, content: ReactNode = <Text>content</Text>) {
  return ThemeProvider ? (
    <ThemeProvider scheme={scheme}>{content}</ThemeProvider>
  ) : (
    <>{content}</>
  );
}

function rootStyle(): unknown {
  return screen.queryByTestId("theme-root")?.props.style;
}

describe("DistriLux device appearance", () => {
  beforeEach(() => reportDeviceScheme("light"));

  it("reuses the root style for the same scheme and switches styles with the scheme", async () => {
    const view = await render(tree("dark"));
    const dark = rootStyle();
    expect(dark).toEqual(expect.any(Object));

    await view.rerender(tree("dark"));
    expect(rootStyle()).toBe(dark);

    await view.rerender(tree("light"));
    expect(rootStyle()).toEqual(expect.any(Object));
    expect(rootStyle()).not.toBe(dark);
  });

  it("uses the root style for the current device scheme", async () => {
    const view = await render(tree("light"));
    const light = rootStyle();
    await view.rerender(tree("dark"));
    const dark = rootStyle();
    expect(dark).not.toBe(light);

    reportDeviceScheme("dark");
    await view.rerender(tree());
    expect(rootStyle()).toBe(dark);

    reportDeviceScheme("light");
    await view.rerender(tree());
    expect(rootStyle()).toBe(light);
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
