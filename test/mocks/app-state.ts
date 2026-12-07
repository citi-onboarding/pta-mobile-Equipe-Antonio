/**
 * A fake `AppState` for tests that move the app between the foreground and
 * the background.
 *
 * It records every "change" listener the code under test registers, so a test
 * can emit a state to all of them, as the operating system does. Restore it
 * with `jest.restoreAllMocks()` after each test.
 */
import { AppState, type AppStateStatus } from "react-native";

export function trackAppState() {
  const listeners = new Set<(state: AppStateStatus) => void>();
  const remove = jest.fn();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    listeners.add(listener);
    return {
      remove: () => {
        remove();
        listeners.delete(listener);
      },
    };
  });
  return {
    remove,
    listeners,
    emit(state: AppStateStatus) {
      for (const listener of listeners) listener(state);
    },
  };
}
