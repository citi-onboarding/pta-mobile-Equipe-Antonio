import { Platform } from "react-native";

import { act, renderHook } from "@test/render";

import { useWebExitGuard, type ExitGuardWindow } from "../use-web-exit-guard";

type Entry = { state: unknown; url: string };
type Listener = (event: { state?: unknown }) => void;

/**
 * A browser tab as the guard sees it: a list of history entries, pushState
 * that drops the forward entries, and Back that fires popstate with the
 * state of the entry it lands on, or leaves the app at the first entry.
 */
function fakeBrowser(firstState: unknown = { id: "painel" }) {
  const entries: Entry[] = [{ state: firstState, url: "/" }];
  let index = 0;
  let left = false;
  const listeners = new Map<string, Set<Listener>>();
  const fire = (type: string, event: { state?: unknown } = {}) =>
    listeners.get(type)?.forEach((listener) => listener(event));
  const win: ExitGuardWindow = {
    history: {
      get state() {
        return entries[index]!.state;
      },
      pushState(state: unknown, _title: string, url?: string | null) {
        entries.splice(index + 1);
        entries.push({ state, url: url ?? entries[index]!.url });
        index += 1;
      },
    },
    location: {
      get href() {
        return entries[index]!.url;
      },
    },
    addEventListener(type: string, listener: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
  };
  return {
    win,
    tap: () => fire("pointerdown"),
    /** The router opening a route: a new entry with its own id. */
    open: (id: string, url: string) => win.history.pushState({ id }, "", url),
    back: () => {
      if (index === 0) {
        left = true;
        return;
      }
      index -= 1;
      fire("popstate", { state: entries[index]!.state });
    },
    entries: () => entries.length,
    hasLeft: () => left,
  };
}

const realOS = Platform.OS;
function onPlatform(os: typeof Platform.OS) {
  Object.defineProperty(Platform, "OS", { value: os, configurable: true });
}

describe("useWebExitGuard", () => {
  beforeEach(() => onPlatform("web"));
  afterEach(() => onPlatform(realOS));

  it("asks before Back leaves the app from the home screen", async () => {
    const browser = fakeBrowser();
    const { result } = await renderHook(() =>
      useWebExitGuard(true, browser.win),
    );

    await act(async () => browser.tap());
    await act(async () => browser.back());

    expect(browser.hasLeft()).toBe(false);
    expect(result.current.askingToLeave).toBe(true);
  });

  it("lets Back return from another screen to the home screen without asking", async () => {
    const browser = fakeBrowser();
    const { result } = await renderHook(() =>
      useWebExitGuard(true, browser.win),
    );

    await act(async () => browser.tap());
    browser.open("risco", "/churn-risk");
    browser.open("cliente", "/clientes/1");
    await act(async () => browser.back());
    await act(async () => browser.back());

    expect(result.current.askingToLeave).toBe(false);
    expect(browser.hasLeft()).toBe(false);
  });

  it("leaves on a second Back, and guards again after the next touch", async () => {
    const browser = fakeBrowser();
    const { result } = await renderHook(() =>
      useWebExitGuard(true, browser.win),
    );
    await act(async () => browser.tap());
    await act(async () => browser.back());
    expect(result.current.askingToLeave).toBe(true);

    await act(async () => browser.tap());
    expect(result.current.askingToLeave).toBe(false);
    await act(async () => browser.back());
    expect(browser.hasLeft()).toBe(false);
    expect(result.current.askingToLeave).toBe(true);

    await act(async () => browser.back());
    expect(browser.hasLeft()).toBe(true);
  });

  it("adds one guard entry however many times the screen is touched", async () => {
    const browser = fakeBrowser();
    await renderHook(() => useWebExitGuard(true, browser.win));

    await act(async () => {
      browser.tap();
      browser.tap();
      browser.tap();
    });

    expect(browser.entries()).toBe(2);
  });

  it("does nothing when disabled or outside the web", async () => {
    const disabled = fakeBrowser();
    await renderHook(() => useWebExitGuard(false, disabled.win));
    await act(async () => disabled.tap());
    expect(disabled.entries()).toBe(1);

    onPlatform("android");
    const phone = fakeBrowser();
    await renderHook(() => useWebExitGuard(true, phone.win));
    await act(async () => phone.tap());
    expect(phone.entries()).toBe(1);
  });
});
