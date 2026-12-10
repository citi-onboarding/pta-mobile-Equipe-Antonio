/**
 * Global test setup, loaded before every suite.
 *
 * The mocks below cover native modules that do not exist in the Jest
 * environment. Without them, any test that mounts the provider tree would fail
 * for reasons unrelated to what it is testing.
 */

import { setUpTests } from "react-native-reanimated";

import { markOpeningShown } from "@/features/auth/components/login-intro";

import { setConnection } from "./mocks/connection";

process.env.EXPO_PUBLIC_API_URL = "https://distrilux.example.test";

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 8,
}));

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn().mockResolvedValue(undefined),
  hideAsync: jest.fn().mockResolvedValue(undefined),
  setOptions: jest.fn(),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("@expo-google-fonts/barlow", () => ({
  useFonts: jest.fn(() => [true, null]),
  Barlow_400Regular: "Barlow_400Regular",
  Barlow_500Medium: "Barlow_500Medium",
  Barlow_600SemiBold: "Barlow_600SemiBold",
}));

jest.mock("@expo-google-fonts/saira", () => ({
  Saira_500Medium: "Saira_500Medium",
  Saira_600SemiBold: "Saira_600SemiBold",
  Saira_700Bold: "Saira_700Bold",
  Saira_800ExtraBold: "Saira_800ExtraBold",
}));

jest.mock("react-native-worklets", () =>
  jest.requireActual("react-native-worklets/src/mock"),
);
setUpTests();

// The library's own mock. Tests change the state with `setConnection`.
jest.mock("@react-native-community/netinfo", () =>
  jest.requireActual("@react-native-community/netinfo/jest/netinfo-mock.js"),
);

// Every test starts online, whatever the previous test left behind.
beforeEach(() => {
  setConnection(true);
});

// The sign-in opening plays once per app run. Suites start after it, as a
// returning user would; the opening's own tests reset it.
beforeEach(() => {
  markOpeningShown();
});

// Every test starts with clean mocks.
afterEach(() => {
  jest.clearAllMocks();
});
