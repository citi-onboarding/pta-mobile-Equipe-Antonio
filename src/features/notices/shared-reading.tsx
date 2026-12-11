import {
  createContext,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import type { NoticesReading } from "./types";

type SharedNotices = {
  /** The last successful reading, unless something newer has discarded it. */
  reading: NoticesReading | undefined;
  /**
   * Discards the reading for a new read. The returned function shares that
   * read's result, unless a read started or `clear` ran after it.
   */
  startRead: () => (reading: NoticesReading) => void;
  clear: () => void;
};

export const SharedNoticesContext = createContext<SharedNotices | undefined>(
  undefined,
);

/**
 * Lets the notices list open with the reading the home shortcut counted. The
 * reading lives only in memory, as long as this provider is mounted: it is
 * placed inside the authenticated tree, so it ends with a sign-out or a 401 the
 * app sees. A session that ends on the server unseen is covered by the reader,
 * which reuses only a recent reading (`useNotices`).
 */
export function NoticesProvider({ children }: { children: ReactNode }) {
  const [reading, setReading] = useState<NoticesReading>();
  const latest = useRef(0);

  const clear = useCallback(() => {
    latest.current += 1;
    setReading(undefined);
  }, []);

  const startRead = useCallback(() => {
    clear();
    const own = latest.current;
    return (next: NoticesReading) => {
      if (own === latest.current) setReading(next);
    };
  }, [clear]);

  const value = useMemo(
    () => ({ reading, startRead, clear }),
    [reading, startRead, clear],
  );

  return (
    <SharedNoticesContext.Provider value={value}>
      {children}
    </SharedNoticesContext.Provider>
  );
}
