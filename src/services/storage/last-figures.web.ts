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
