import { useNetInfo } from "@react-native-community/netinfo";
import { Platform } from "react-native";

/**
 * Whether the device has a network connection: `true`, `false`, or `null`
 * while the state is not known yet (right after the app opens).
 *
 * On Android, a network that is connected but cannot reach the internet also
 * counts as offline: the library takes that from the operating system's own
 * check of the network. On iOS and the web that check is a request the library
 * makes itself, which some networks block, so there only the connection
 * counts. Screens only warn on `false`, so a state still being determined
 * never shows a false alarm.
 */
export function useIsOnline(): boolean | null {
  const { isConnected, isInternetReachable } = useNetInfo();

  if (
    Platform.OS === "android" &&
    isConnected === true &&
    isInternetReachable === false
  ) {
    return false;
  }

  return isConnected;
}
