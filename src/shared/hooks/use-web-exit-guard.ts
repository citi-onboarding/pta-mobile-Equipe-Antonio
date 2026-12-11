import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";

type HistoryState = { id?: unknown; [GUARD]?: true } | null | undefined;
type Listener = (event: { state?: unknown }) => void;

/** The part of `window` the guard uses, so tests can stand in for it. */
export type ExitGuardWindow = {
  history: {
    readonly state: unknown;
    pushState(state: unknown, title: string, url?: string | null): void;
  };
  location: { readonly href: string };
  addEventListener(type: string, listener: Listener, capture?: boolean): void;
  removeEventListener(
    type: string,
    listener: Listener,
    capture?: boolean,
  ): void;
};

const GUARD = "distriluxExitGuard";

const browserWindow = () => (globalThis as { window?: ExitGuardWindow }).window;

/**
 * In a browser, and above all in the home-screen web app on Android, Back on
 * the first screen closes the app, and the session kept only in memory goes
 * with it. The guard adds one history entry over the first screen; Back then
 * lands on it and the app asks before leaving, and a second Back leaves.
 *
 * The entry is added on the first touch or key press because Chrome skips,
 * on Back, entries added without a user gesture. It copies the entry below it,
 * so the router, which reads only the `id` of the state, sees the same screen.
 */
export function useWebExitGuard(
  enabled: boolean,
  win: ExitGuardWindow | undefined = browserWindow(),
) {
  const [askingToLeave, setAskingToLeave] = useState(false);

  useEffect(() => {
    if (!enabled || Platform.OS !== "web" || !win) return;
    const read = () => win.history.state as HistoryState;
    let guarded = read()?.[GUARD] === true;
    let baseId = read()?.id;

    const arm = () => {
      if (guarded) return;
      const below = read();
      baseId = below?.id;
      win.history.pushState(
        { ...(below ?? {}), [GUARD]: true },
        "",
        win.location.href,
      );
      guarded = true;
      setAskingToLeave(false);
    };
    const onPopState = (event: { state?: unknown }) => {
      const state = event.state as HistoryState;
      // Another screen's entry, or the guard itself: the router handles it.
      if (!guarded || state?.[GUARD] || state?.id !== baseId) return;
      guarded = false;
      setAskingToLeave(true);
    };

    win.addEventListener("pointerdown", arm, true);
    win.addEventListener("keydown", arm, true);
    win.addEventListener("popstate", onPopState);
    return () => {
      win.removeEventListener("pointerdown", arm, true);
      win.removeEventListener("keydown", arm, true);
      win.removeEventListener("popstate", onPopState);
    };
  }, [enabled, win]);

  const stay = useCallback(() => setAskingToLeave(false), []);
  return { askingToLeave, stay };
}
