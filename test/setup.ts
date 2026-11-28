/**
 * Global test setup, loaded before every suite.
 *
 * The mocks below cover native modules that do not exist in the Jest
 * environment. Without them, any test that mounts the provider tree would fail
 * for reasons unrelated to what it is testing.
 */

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
  useFonts: () => [true, null],
  Barlow_300Light: "Barlow_300Light",
  Barlow_400Regular: "Barlow_400Regular",
  Barlow_500Medium: "Barlow_500Medium",
  Barlow_600SemiBold: "Barlow_600SemiBold",
}));

// The library's own mock. Tests change the state with `setConnection`.
jest.mock("@react-native-community/netinfo", () =>
  jest.requireActual("@react-native-community/netinfo/jest/netinfo-mock.js"),
);

// Every test starts online, whatever the previous test left behind.
beforeEach(() => {
  setConnection(true);
});

// Every test starts with clean mocks.
afterEach(() => {
  jest.clearAllMocks();
});
