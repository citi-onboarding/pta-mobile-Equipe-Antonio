import * as SecureStore from "expo-secure-store";

import { resetLastFiguresForTests } from "@/services/storage/last-figures";

export const sessionKey = "distrilux.manager.session";
export const figuresKey = "distrilux.manager.last-figures";
export const appearanceKey = "distrilux.appearance";

export function mockSecureStore() {
  const entries = new Map<string, string>();

  function mockEntry(key: string) {
    const read = jest.fn<
      ReturnType<typeof SecureStore.getItemAsync>,
      Parameters<typeof SecureStore.getItemAsync>
    >();
    const write = jest.fn<
      ReturnType<typeof SecureStore.setItemAsync>,
      Parameters<typeof SecureStore.setItemAsync>
    >();
    const clear = jest.fn<
      ReturnType<typeof SecureStore.deleteItemAsync>,
      Parameters<typeof SecureStore.deleteItemAsync>
    >();

    return {
      read,
      write,
      clear,
      get value() {
        return entries.get(key) ?? null;
      },
      set value(value: string | null) {
        if (value === null) entries.delete(key);
        else entries.set(key, value);
      },
      reset() {
        read
          .mockReset()
          .mockImplementation(async () => entries.get(key) ?? null);
        write.mockReset().mockImplementation(async (_key, value) => {
          entries.set(key, value);
        });
        clear.mockReset().mockImplementation(async () => {
          entries.delete(key);
        });
      },
    };
  }

  const session = mockEntry(sessionKey);
  const figures = mockEntry(figuresKey);
  const appearance = mockEntry(appearanceKey);
  const byKey = new Map([
    [sessionKey, session],
    [figuresKey, figures],
    [appearanceKey, appearance],
  ]);

  function entry(key: string) {
    const result = byKey.get(key);
    if (!result) throw new Error(`Unexpected SecureStore key: ${key}`);
    return result;
  }

  beforeEach(() => {
    entries.clear();
    session.reset();
    figures.reset();
    appearance.reset();
    resetLastFiguresForTests();
    jest
      .mocked(SecureStore.getItemAsync)
      .mockReset()
      .mockImplementation((...args) => entry(args[0]).read(...args));
    jest
      .mocked(SecureStore.setItemAsync)
      .mockReset()
      .mockImplementation((...args) => entry(args[0]).write(...args));
    jest
      .mocked(SecureStore.deleteItemAsync)
      .mockReset()
      .mockImplementation((...args) => entry(args[0]).clear(...args));
  });

  return { session, figures, appearance };
}
