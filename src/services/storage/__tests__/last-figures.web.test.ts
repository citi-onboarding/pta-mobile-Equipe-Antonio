import * as SecureStore from "expo-secure-store";

import { lastFigures as webFigures } from "../last-figures.web";

const reading = {
  week: { start: "2026-11-23", end: "2026-11-29" },
  weeklyRevenueCents: 18450000,
  previousWeeklyRevenueCents: 16113537,
  lateCustomers: { count: 12, overdueCents: -10000 },
  risk: {
    high: 9,
    medium: 14,
    scoredOn: "2026-12-07",
    source: "days_rule" as const,
  },
  fetchedAt: "2026-11-30T17:32:00.000Z",
  sessionActiveAt: "2026-11-30T17:31:58.000Z",
};
const stored = { version: 3, ...reading };

describe("web aggregate figures", () => {
  it("retains figures only in the current page and uses the same erase gate (T18)", async () => {
    const cache = webFigures;
    const originalStorage = Object.getOwnPropertyDescriptor(
      globalThis,
      "localStorage",
    );
    const readBrowserStorage = jest.fn(() => {
      throw new Error("Persistent browser storage must not be used");
    });
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get: readBrowserStorage,
    });

    try {
      const ticket = cache.ticket();
      await cache.save(reading, ticket);
      expect(await cache.read()).toEqual(stored);

      await jest.isolateModulesAsync(async () => {
        const { lastFigures: reloaded } = jest.requireActual<
          typeof import("../last-figures.web")
        >("../last-figures.web");
        expect(await reloaded.read()).toBeNull();
      });

      await cache.clear();
      expect(await cache.read()).toBeNull();
      cache.reopen();
      await cache.save(reading, ticket);
      expect(await cache.read()).toBeNull();
      await cache.save(reading, cache.ticket());
      expect(await cache.read()).toEqual(stored);

      expect(readBrowserStorage).not.toHaveBeenCalled();
      expect(SecureStore.getItemAsync).not.toHaveBeenCalled();
      expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
      expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
    } finally {
      if (originalStorage) {
        Object.defineProperty(globalThis, "localStorage", originalStorage);
      } else {
        Reflect.deleteProperty(globalThis, "localStorage");
      }
    }
  });
});
