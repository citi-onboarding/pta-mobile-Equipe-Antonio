import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const key = "distrilux.appearance";

export const appearanceStorage = {
  async read() {
    return Platform.OS === "web"
      ? globalThis.localStorage?.getItem(key)
      : SecureStore.getItemAsync(key);
  },
  async write(value: string) {
    if (Platform.OS === "web") {
      globalThis.localStorage?.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
};
