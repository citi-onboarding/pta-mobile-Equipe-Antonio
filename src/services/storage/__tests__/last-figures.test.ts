import * as SecureStore from "expo-secure-store";

import { manualAsync } from "@test/mocks/manual-async";

import {
  lastFigures as nativeFigures,
  OFFLINE_FIGURES_MAX_AGE_MS,
  resetLastFiguresForTests as resetNativeFigures,
} from "../last-figures";

const storageKey = "distrilux.manager.last-figures";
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
const { risk: _risk, ...versionTwoReading } = reading;
const storedVersionTwo = { version: 2, ...versionTwoReading };
const sessionActiveAt = new Date(reading.sessionActiveAt).getTime();
const limitAt = (elapsedMs: number) => ({
  now: new Date(sessionActiveAt + elapsedMs),
  maxAgeMs: OFFLINE_FIGURES_MAX_AGE_MS,
});

const get = jest.mocked(SecureStore.getItemAsync);
const set = jest.mocked(SecureStore.setItemAsync);
const remove = jest.mocked(SecureStore.deleteItemAsync);

let entries: Map<string, string>;

beforeEach(() => {
  entries = new Map();
  get.mockReset().mockImplementation(async (key) => entries.get(key) ?? null);
  set.mockReset().mockImplementation(async (key, value) => {
    entries.set(key, value);
  });
  remove.mockReset().mockImplementation(async (key) => {
    entries.delete(key);
  });
  resetNativeFigures();
});

describe("native aggregate figures", () => {
  it.each([
    ["empty", ""],
    ["broken JSON", "{"],
    ["old version", JSON.stringify({ ...stored, version: 0 })],
    [
      "version 1 record",
      JSON.stringify({ ...stored, version: 1, sessionActiveAt: undefined }),
    ],
    ["version 2 record", JSON.stringify(storedVersionTwo)],
    [
      "missing session activity time",
      JSON.stringify({ ...stored, sessionActiveAt: undefined }),
    ],
    ["missing timestamp", JSON.stringify({ ...stored, fetchedAt: undefined })],
    [
      "customer name",
      JSON.stringify({ ...stored, companyName: "Example customer" }),
    ],
    [
      "extra nested field",
      JSON.stringify({
        ...stored,
        lateCustomers: { ...stored.lateCustomers, customerCode: "C1" },
      }),
    ],
    [
      "risk customer code",
      JSON.stringify({
        ...stored,
        risk: { ...stored.risk, customerCode: "C1" },
      }),
    ],
    [
      "negative risk count",
      JSON.stringify({ ...stored, risk: { ...stored.risk, high: -1 } }),
    ],
    [
      "invalid risk calculation date",
      JSON.stringify({
        ...stored,
        risk: { ...stored.risk, scoredOn: "2026-02-30" },
      }),
    ],
    [
      "fractional cents",
      JSON.stringify({ ...stored, weeklyRevenueCents: 0.5 }),
    ],
    [
      "unsafe cents",
      JSON.stringify({
        ...stored,
        previousWeeklyRevenueCents: Number.MAX_SAFE_INTEGER + 1,
      }),
    ],
    [
      "negative count",
      JSON.stringify({
        ...stored,
        lateCustomers: { ...stored.lateCustomers, count: -1 },
      }),
    ],
    [
      "fractional count",
      JSON.stringify({
        ...stored,
        lateCustomers: { ...stored.lateCustomers, count: 1.5 },
      }),
    ],
    [
      "invalid week date",
      JSON.stringify({
        ...stored,
        week: { ...stored.week, start: "2026-11-31" },
      }),
    ],
    [
      "invalid timestamp",
      JSON.stringify({ ...stored, fetchedAt: "2026-11-30" }),
    ],
  ])("rejects and erases %s data (T10)", async (_label, raw) => {
    entries.set(storageKey, raw);

    expect(await nativeFigures.read()).toBeNull();
    expect(entries.has(storageKey)).toBe(false);
  });

  it("treats absent and unreadable storage as an empty reading (T10)", async () => {
    expect(await nativeFigures.read()).toBeNull();

    entries.set(storageKey, JSON.stringify(stored));
    get.mockRejectedValueOnce(new Error("Storage unavailable"));
    expect(await nativeFigures.read()).toBeNull();
    expect(await nativeFigures.read()).toEqual(stored);
  });

  it("erases a native write already in progress before reopening (T15)", async () => {
    const nativeWrite = manualAsync<void>();
    set.mockImplementationOnce(async (key, value) => {
      await nativeWrite.fn();
      entries.set(key, value);
    });

    const write = nativeFigures.save(reading, nativeFigures.ticket());
    await Promise.resolve();
    try {
      expect(nativeWrite.fn).toHaveBeenCalledTimes(1);
      const clear = nativeFigures.clear();
      nativeFigures.reopen();
      await Promise.resolve();
      expect(remove).not.toHaveBeenCalled();
      nativeWrite.call(0).resolve();
      await Promise.all([write, clear]);
      expect(entries.has(storageKey)).toBe(false);
      expect(await nativeFigures.read()).toBeNull();
    } finally {
      nativeWrite.call(0).resolve();
      await write;
    }
  });

  it("keeps the latest complete reading and rejects stale tickets even after reopening (T15)", async () => {
    const cache = nativeFigures;
    const latest = { ...reading, weeklyRevenueCents: 1 };
    const ticket = cache.ticket();
    await cache.save(reading, ticket);
    await cache.save(latest, cache.ticket());

    expect(await cache.read()).toEqual({ version: 3, ...latest });
    expect([...entries.keys()]).toEqual([storageKey]);
    expect(set).toHaveBeenLastCalledWith(storageKey, expect.any(String), {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });

    await cache.clear();
    await cache.clear();
    expect(entries.has(storageKey)).toBe(false);
    expect(await cache.read()).toBeNull();

    const closedTicket = cache.ticket();
    await cache.save(reading, closedTicket);
    expect(entries.has(storageKey)).toBe(false);
    cache.reopen();
    await cache.save(reading, ticket);
    await cache.save(reading, closedTicket);
    expect(await cache.read()).toBeNull();
    await cache.save(latest, cache.ticket());
    expect(await cache.read()).toEqual({ version: 3, ...latest });
  });

  it("writes only the approved risk aggregates and no customer details", async () => {
    const ticket = nativeFigures.ticket();
    const input = {
      ...reading,
      customerCode: "PRIVATE-CUSTOMER-CODE",
      companyName: "Private Company",
    };

    await nativeFigures.save(input, ticket);

    const raw = entries.get(storageKey)!;
    expect(JSON.parse(raw)).toEqual(stored);
    expect(raw).not.toMatch(/PRIVATE-CUSTOMER-CODE|Private Company/);
  });

  it("retains a null risk aggregate when the risk request did not succeed", async () => {
    const input = { ...reading, risk: null };

    await nativeFigures.save(input, nativeFigures.ticket());

    expect(await nativeFigures.read()).toEqual({ version: 3, ...input });
  });

  it("matches the API session idle limit of 2 hours (C1)", () => {
    expect(OFFLINE_FIGURES_MAX_AGE_MS).toBe(2 * 60 * 60 * 1000);
  });

  it("returns a reading 1h59 after the last accepted request (C1)", async () => {
    entries.set(storageKey, JSON.stringify(stored));

    expect(
      await nativeFigures.read(limitAt(OFFLINE_FIGURES_MAX_AGE_MS - 60_000)),
    ).toEqual(stored);
    expect(entries.get(storageKey)).toBe(JSON.stringify(stored));
  });

  it.each([
    ["exactly 2 hours old", OFFLINE_FIGURES_MAX_AGE_MS],
    ["3 hours old", 3 * 60 * 60 * 1000],
    ["dated after the current clock", -1000],
  ])(
    "erases a reading %s when a limit is given (C1)",
    async (_label, elapsedMs) => {
      entries.set(storageKey, JSON.stringify(stored));

      expect(await nativeFigures.read(limitAt(elapsedMs))).toBeNull();
      expect(entries.has(storageKey)).toBe(false);
      expect(await nativeFigures.read()).toBeNull();
    },
  );

  it("ignores the age when no limit is given (C1)", async () => {
    entries.set(storageKey, JSON.stringify(stored));

    expect(await nativeFigures.read()).toEqual(stored);
    expect(entries.get(storageKey)).toBe(JSON.stringify(stored));
  });
});
