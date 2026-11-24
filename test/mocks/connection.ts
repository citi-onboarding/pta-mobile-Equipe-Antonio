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

const STATES: Record<"online" | "offline" | "unknown", NetInfoState> = {
  online: {
    type: NetInfoStateType.other,
    isConnected: true,
    isInternetReachable: true,
    details: { isConnectionExpensive: false },
  },
  offline: {
    type: NetInfoStateType.none,
    isConnected: false,
    isInternetReachable: false,
    details: null,
  },
  unknown: {
    type: NetInfoStateType.unknown,
    isConnected: null,
    isInternetReachable: null,
    details: null,
  },
};

/** `true` online, `false` offline, `null` not determined yet. */
export function setConnection(isConnected: boolean | null) {
  const state =
    isConnected === null ? "unknown" : isConnected ? "online" : "offline";

  jest.mocked(useNetInfo).mockReturnValue(STATES[state]);
}
