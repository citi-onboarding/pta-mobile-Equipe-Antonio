/**
 * Connection state for tests.
 *
 * `test/setup.ts` replaces `@react-native-community/netinfo` with the
 * library's own Jest mock and puts every test back online. A test that needs
 * another state calls `setConnection` before rendering.
 *
 * The reset matters: `jest.clearAllMocks()` clears calls, not the value a mock
 * returns, so an offline test would otherwise leak into the next one.
 */
import {
  type NetInfoState,
  NetInfoStateType,
  useNetInfo,
} from "@react-native-community/netinfo";

const OFFLINE: NetInfoState = {
  type: NetInfoStateType.none,
  isConnected: false,
  isInternetReachable: false,
  details: null,
};

const UNKNOWN: NetInfoState = {
  type: NetInfoStateType.unknown,
  isConnected: null,
  isInternetReachable: null,
  details: null,
};

/**
 * `true` online, `false` offline, `null` not determined yet.
 *
 * The second argument is whether the internet answers, for a phone that is
 * connected: `setConnection(true, false)` is a Wi-Fi without internet, and
 * `setConnection(true, null)` a network the system is still checking.
 */
export function setConnection(
  isConnected: boolean | null,
  isInternetReachable: boolean | null = isConnected,
) {
  const state: NetInfoState =
    isConnected === null
      ? UNKNOWN
      : isConnected
        ? {
            type: NetInfoStateType.other,
            isConnected: true,
            isInternetReachable,
            details: { isConnectionExpensive: false },
          }
        : OFFLINE;

  jest.mocked(useNetInfo).mockReturnValue(state);
}
