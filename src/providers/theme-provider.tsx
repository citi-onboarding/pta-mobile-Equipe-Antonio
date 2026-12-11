import * as SystemUI from "expo-system-ui";
import { useColorScheme } from "nativewind";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { View } from "react-native";

import { appearanceStorage } from "@/services/storage/appearance";
import {
  ThemeSchemeContext,
  themeVars,
  type ThemeScheme,
} from "@/styles/theme";
import { colors } from "@/styles/tokens";

type AppearancePreference = ThemeScheme | "system";
const AppearanceContext = createContext({
  preference: "system" as AppearancePreference,
  select: (_preference: AppearancePreference) => {},
});
let savedWrite: Promise<void> = Promise.resolve();

export function useAppearancePreference() {
  return useContext(AppearanceContext);
}

export function ThemeProvider({
  children,
  scheme,
  manageAppearance = false,
}: {
  children: ReactNode;
  scheme?: ThemeScheme;
  manageAppearance?: boolean;
}) {
  const { colorScheme } = useColorScheme();
  // The app opens dark until the person picks another appearance.
  const [preference, setPreference] = useState<AppearancePreference>(
    manageAppearance ? "dark" : "system",
  );
  const selected = useRef(false);
  const activeScheme =
    scheme ?? (preference === "system" ? (colorScheme ?? "light") : preference);

  useEffect(() => {
    if (!manageAppearance) return;
    let active = true;
    void savedWrite
      .then(() => appearanceStorage.read())
      .then((value) => {
        if (
          active &&
          !selected.current &&
          (value === "light" || value === "dark" || value === "system")
        ) {
          setPreference(value);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [manageAppearance]);

  useEffect(() => {
    if (manageAppearance)
      void SystemUI.setBackgroundColorAsync(colors[activeScheme].surface);
  }, [activeScheme, manageAppearance]);

  function select(value: AppearancePreference) {
    selected.current = true;
    setPreference(value);
    if (manageAppearance) {
      savedWrite = savedWrite
        .then(() => appearanceStorage.write(value))
        .catch(() => {});
    }
  }

  return (
    <AppearanceContext.Provider value={{ preference, select }}>
      <ThemeSchemeContext.Provider value={activeScheme}>
        <View
          testID="theme-root"
          className="flex-1"
          style={themeVars[activeScheme]}
        >
          {children}
        </View>
      </ThemeSchemeContext.Provider>
    </AppearanceContext.Provider>
  );
}
