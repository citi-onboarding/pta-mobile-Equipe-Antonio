import { z } from "zod";

/**
 * How long a saved reading may be shown on the offline screen, which opens
 * without validating the token. It mirrors the API session idle limit
 * (`SESSION_TTL_HOURS`, 2 hours by default; ADR-0001 in the API repository and
 * its `deploy.md`): every saved reading came from a request the API accepted,
 * so the session is alive at least until that request plus this limit. If the
 * API changes `SESSION_TTL_HOURS`, change this value with it.
 *
 * This is not a client session timer (S1-09): passing the limit hides and
 * erases only the figures; the token and the session status stay untouched.
 */
export const OFFLINE_FIGURES_MAX_AGE_MS = 2 * 60 * 60 * 1000;

// Version 3 adds only the latest risk aggregates; earlier records are discarded.
const version = 3;
const figuresSchema = z.strictObject({
  version: z.literal(version),
  week: z.strictObject({ start: z.iso.date(), end: z.iso.date() }),
  weeklyRevenueCents: z.int(),
  previousWeeklyRevenueCents: z.int(),
  lateCustomers: z.strictObject({
    count: z.int().nonnegative(),
    overdueCents: z.int(),
  }),
  risk: z
    .strictObject({
      high: z.int().nonnegative(),
      medium: z.int().nonnegative(),
      scoredOn: z.iso.date(),
      source: z.enum(["model", "days_rule"]),
    })
    .nullable(),
  fetchedAt: z.iso.datetime(),
  /** Taken just before the request that produced this reading. */
  sessionActiveAt: z.iso.datetime(),
});

export type StoredFigures = z.infer<typeof figuresSchema>;
export type LastFiguresInput = Omit<StoredFigures, "version">;

/** Hides a reading whose session may have expired on the API. */
export type ReadLimit = { now: Date; maxAgeMs: number };

type Storage = {
  read(): Promise<string | null>;
  write(value: string): Promise<void>;
  clear(): Promise<void>;
};

/**
 * A reading dated after the device clock is also rejected: the clock was moved
 * back, so its age cannot be trusted.
 */
function withinLimit(figures: StoredFigures, limit?: ReadLimit) {
  if (!limit) return true;
  const age = limit.now.getTime() - Date.parse(figures.sessionActiveAt);
  return age >= 0 && age < limit.maxAgeMs;
}

/** When a reading stops being shown on the offline screen. */
export function offlineFiguresExpireAt(figures: StoredFigures) {
  return Date.parse(figures.sessionActiveAt) + OFFLINE_FIGURES_MAX_AGE_MS;
}

export function createLastFigures(storage: Storage) {
  let open = true;
  let generation = 0;
  let pending = Promise.resolve();

  function serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = pending.then(operation);
    pending = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  function accepts(ticket: number) {
    return open && ticket === generation;
  }

  async function erase() {
    try {
      await storage.clear();
    } catch {
      await storage.write("");
    }
  }

  const lastFigures = {
    ticket: () => generation,

    reopen() {
      if (open) return;
      ++generation;
      open = true;
    },

    clear() {
      open = false;
      ++generation;
      return serialize(erase);
    },

    save(input: LastFiguresInput, ticket: number): Promise<void> {
      if (!accepts(ticket)) return Promise.resolve();
      const value: StoredFigures = {
        version,
        week: { start: input.week.start, end: input.week.end },
        weeklyRevenueCents: input.weeklyRevenueCents,
        previousWeeklyRevenueCents: input.previousWeeklyRevenueCents,
        lateCustomers: {
          count: input.lateCustomers.count,
          overdueCents: input.lateCustomers.overdueCents,
        },
        risk:
          input.risk === null
            ? null
            : {
                high: input.risk.high,
                medium: input.risk.medium,
                scoredOn: input.risk.scoredOn,
                source: input.risk.source,
              },
        fetchedAt: input.fetchedAt,
        sessionActiveAt: input.sessionActiveAt,
      };
      return serialize(async () => {
        if (accepts(ticket)) await storage.write(JSON.stringify(value));
      });
    },

    read(limit?: ReadLimit): Promise<StoredFigures | null> {
      if (!open) return Promise.resolve(null);
      const ticket = generation;
      return serialize(async () => {
        if (!accepts(ticket)) return null;

        let raw: string | null;
        try {
          raw = await storage.read();
        } catch {
          return null;
        }
        if (!accepts(ticket) || raw === null) return null;

        try {
          const result = figuresSchema.safeParse(JSON.parse(raw));
          if (result.success && withinLimit(result.data, limit)) {
            return result.data;
          }
        } catch {
          // Malformed JSON is discarded just like an invalid record.
        }
        await erase().catch(() => {});
        return null;
      });
    },
  };

  // Test-only: the app never calls it. It reopens the module-level instance
  // between tests without touching the stored record.
  function resetLastFiguresForTests() {
    open = true;
    ++generation;
  }

  return { lastFigures, resetLastFiguresForTests };
}
