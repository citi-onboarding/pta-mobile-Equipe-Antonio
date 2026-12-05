import { createLastFigures } from "./last-figures-store";

export type { LastFiguresInput, StoredFigures } from "./last-figures-store";

let cached: string | null = null;

export const { lastFigures, resetLastFiguresForTests } = createLastFigures({
  async read() {
    return cached;
  },
  async write(value) {
    cached = value;
  },
  async clear() {
    cached = null;
  },
});
