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
import { type ReactNode, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type Metrics,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";

import { useTokens } from "@/styles/tokens";

import { SessionProvider } from "./session-provider";
import { ThemeProvider } from "./theme-provider";

/**
 * Composition of every application-wide provider.
 *
 * It lives here rather than in `src/app/_layout.tsx` so the routing layer stays
 * free of logic (rule R1), and so tests can mount the exact same tree through
 * `test/render.tsx`.
 */

SplashScreen.preventAutoHideAsync();

const fonts = {
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Saira_600SemiBold,
  Saira_700Bold,
  Saira_800ExtraBold,
};

export type AppProvidersProps = {
  children: ReactNode;
  /**
   * Tests only. In production the default is the real window metrics, which
   * avoid an extra layout frame on startup.
   */
  initialMetrics?: Metrics | null;
};

export function AppProviders({
  children,
  initialMetrics = initialWindowMetrics,
}: AppProvidersProps) {
  const [fontsLoaded, fontError] = useFonts(fonts);
  const fontsReady = fontsLoaded || fontError !== null;
  const { surface } = useTokens();

  useEffect(() => {
    // Paints the native window background. Without it, Android flashes white
    // between the splash screen and the first frame.
    SystemUI.setBackgroundColorAsync(surface);
  }, [surface]);

  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView className="flex-1">
      {/*
        Edge-to-edge is on: content draws behind the system bars. To respect the
        edges, call `useSafeAreaInsets()` in the screen. To opt out globally,
        wrap the children in
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>.
      */}
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <SessionProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </SessionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
