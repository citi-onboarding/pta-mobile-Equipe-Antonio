import * as SecureStore from "expo-secure-store";

import { createLastFigures } from "./last-figures-store";

export type {
  LastFiguresInput,
  ReadLimit,
  StoredFigures,
} from "./last-figures-store";
export {
  OFFLINE_FIGURES_MAX_AGE_MS,
  offlineFiguresExpireAt,
} from "./last-figures-store";

const KEY = "distrilux.manager.last-figures";

export const { lastFigures, resetLastFiguresForTests } = createLastFigures({
  read: () => SecureStore.getItemAsync(KEY),
  write: (value) =>
    SecureStore.setItemAsync(KEY, value, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }),
  clear: () => SecureStore.deleteItemAsync(KEY),
});
