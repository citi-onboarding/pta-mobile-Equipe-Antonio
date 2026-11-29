import {
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  useFonts,
} from "@expo-google-fonts/barlow";
import {
  Saira_600SemiBold,
  Saira_700Bold,
  Saira_800ExtraBold,
} from "@expo-google-fonts/saira";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useColorScheme } from "nativewind";
import { Text } from "react-native";

import { TEST_METRICS, render, screen } from "@test/render";

import type { ThemeScheme } from "@/styles/theme";
import { colors, fontFamily } from "@/styles/tokens";

import { AppProviders } from "../app-providers";

jest.mock("nativewind", () => ({
  ...jest.requireActual<typeof import("nativewind")>("nativewind"),
  useColorScheme: jest.fn(),
}));

const loadFonts = jest.mocked(useFonts);

function reportDeviceScheme(colorScheme: ThemeScheme) {
  jest.mocked(useColorScheme).mockReturnValue({
    colorScheme,
    setColorScheme: jest.fn(),
    toggleColorScheme: jest.fn(),
  });
}

function tree() {
  return (
    <AppProviders initialMetrics={TEST_METRICS}>
      <Text>content</Text>
    </AppProviders>
  );
}

describe("AppProviders", () => {
  beforeEach(() => reportDeviceScheme("light"));

  it("requests the six DistriLux font weights together", async () => {
    await render(tree());

    expect(loadFonts.mock.calls[0]?.[0]).toStrictEqual({
      Barlow_400Regular,
      Barlow_500Medium,
      Barlow_600SemiBold,
      Saira_600SemiBold,
      Saira_700Bold,
      Saira_800ExtraBold,
    });
  });

  it("exposes the registered font weights through the typography tokens", () => {
    expect(fontFamily).toStrictEqual({
      sans: ["Barlow_400Regular"],
      medium: ["Barlow_500Medium"],
      semibold: ["Barlow_600SemiBold"],
      display: ["Saira_700Bold"],
      "display-semibold": ["Saira_600SemiBold"],
      "display-extrabold": ["Saira_800ExtraBold"],
    });
  });

  it("waits for fonts before revealing content and hides the splash once", async () => {
    loadFonts.mockReturnValueOnce([false, null]);
    const view = await render(tree());
    expect(screen.queryByText("content")).not.toBeOnTheScreen();
    expect(SplashScreen.hideAsync).not.toHaveBeenCalled();

    await view.rerender(tree());
    expect(screen.getByText("content")).toBeOnTheScreen();
    expect(SplashScreen.hideAsync).toHaveBeenCalledTimes(1);

    await view.rerender(tree());
    expect(SplashScreen.hideAsync).toHaveBeenCalledTimes(1);
  });

  it("reveals content and hides the splash once if loading fonts fails", async () => {
    const fontFailure = new Error("font");
    loadFonts.mockReturnValueOnce([false, fontFailure]);
    const view = await render(tree());
    expect(screen.queryByText("content")).toBeOnTheScreen();
    expect(SplashScreen.hideAsync).toHaveBeenCalledTimes(1);

    loadFonts.mockReturnValueOnce([false, fontFailure]);
    await view.rerender(tree());
    expect(SplashScreen.hideAsync).toHaveBeenCalledTimes(1);
  });

  it("paints the native window surface and updates it when the device scheme changes", async () => {
    const view = await render(tree());
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenNthCalledWith(
      1,
      colors.light.surface,
    );

    reportDeviceScheme("dark");
    await view.rerender(tree());
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenNthCalledWith(
      2,
      colors.dark.surface,
    );
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenCalledTimes(2);
  });

  it("mounts the theme root when app content is ready", async () => {
    await render(tree());

    expect(screen.queryByTestId("theme-root")).toBeOnTheScreen();
  });
});
