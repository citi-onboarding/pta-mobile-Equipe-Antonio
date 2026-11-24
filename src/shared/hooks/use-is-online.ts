import { useNetInfo } from "@react-native-community/netinfo";

/**
 * Whether the device has a network connection: `true`, `false`, or `null`
 * while the state is not known yet (right after the app opens).
 *
 * The state comes from the operating system on a phone and from the
 * browser's online status on the web. Screens only warn on `false`, so a
 * state still being determined never shows a false alarm.
 */
export function useIsOnline(): boolean | null {
  return useNetInfo().isConnected;
}
