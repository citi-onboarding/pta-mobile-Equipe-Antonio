import { z } from "zod";

const version = 1;
const figuresSchema = z.strictObject({
  version: z.literal(version),
  week: z.strictObject({ start: z.iso.date(), end: z.iso.date() }),
  weeklyRevenueCents: z.int(),
  previousWeeklyRevenueCents: z.int(),
  lateCustomers: z.strictObject({
    count: z.int().nonnegative(),
    overdueCents: z.int(),
  }),
  fetchedAt: z.iso.datetime(),
});

export type StoredFigures = z.infer<typeof figuresSchema>;
export type LastFiguresInput = Omit<StoredFigures, "version">;

type Storage = {
  read(): Promise<string | null>;
  write(value: string): Promise<void>;
  clear(): Promise<void>;
};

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
        fetchedAt: input.fetchedAt,
      };
      return serialize(async () => {
        if (accepts(ticket)) await storage.write(JSON.stringify(value));
      });
    },

    read(): Promise<StoredFigures | null> {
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
          if (result.success) return result.data;
        } catch {
          // Malformed JSON is discarded just like an invalid record.
        }
        await erase().catch(() => {});
        return null;
      });
    },
  };

  function resetLastFiguresForTests() {
    open = true;
    ++generation;
  }

  return { lastFigures, resetLastFiguresForTests };
}
