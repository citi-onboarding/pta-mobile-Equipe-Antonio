import { useEffect } from "react";

import { trackAppState } from "@test/mocks/app-state";
import { setConnection } from "@test/mocks/connection";
import { manualAsync } from "@test/mocks/manual-async";
import { mockSecureStore } from "@test/mocks/secure-store";
import { act, render } from "@test/render";

import { useNotices } from "../hooks/use-notices";
import { NoticesProvider } from "../shared-reading";
import type { NoticesReading } from "../types";

const { session, figures } = mockSecureStore();

/** Device clock during each case, shortly after every reading below. */
const clock = new Date(2026, 11, 11, 9, 1).getTime();

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(clock);
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** A reading taken `second` seconds past 9:00 on the clock's day. */
function reading(title: string, second: number): NoticesReading {
  return {
    notices: [
      {
        kind: "contract_notice",
        title,
        detail: "Contrato DEMO-031 de Obras Exemplo.",
        referenceDate: "2026-12-20",
      },
    ],
    rejected: 0,
    isSample: false,
    fetchedAt: new Date(2026, 11, 11, 9, 0, second),
  };
}

const shown = (value: NoticesReading) => ({ status: "success", ...value });

type Options = NonNullable<Parameters<typeof useNotices>[0]>;
type Result = ReturnType<typeof useNotices>;

function Reader({
  options,
  report,
}: {
  options: Options;
  report: (result: Result) => void;
}) {
  const result = useNotices(options);
  useEffect(() => {
    report(result);
  });
  return null;
}

/** Readers mounted and removed one by one under the same provider. */
async function mountApp() {
  const readers = new Map<string, Options>();
  const results = new Map<string, Result>();
  const tree = () => (
    <NoticesProvider>
      {[...readers].map(([id, options]) => (
        <Reader
          key={id}
          options={options}
          report={(result) => results.set(id, result)}
        />
      ))}
    </NoticesProvider>
  );
  const view = await render(tree());
  const refresh = () => view.rerender(tree());

  return {
    unmount: () => view.unmount(),
    refresh,
    async open(id: string, options: Options) {
      readers.set(id, options);
      await refresh();
    },
    async close(id: string) {
      readers.delete(id);
      await refresh();
    },
    result: (id: string) => results.get(id)!,
    state: (id: string) => results.get(id)!.state,
  };
}

function manualSource() {
  const { fn, call } = manualAsync<NoticesReading>();
  return { source: fn, call };
}

/** Home read `first`, and the list opened on it without a request. */
async function appWithSharedReading(first: NoticesReading) {
  const home = manualSource();
  const list = manualSource();
  const app = await mountApp();
  await app.open("home", { source: home.source });
  await act(async () => home.call(0).resolve(first));
  await app.open("list", { source: list.source, reuseSharedReading: true });
  return { app, home, list };
}

describe("shared notices reading", () => {
  it.each([
    ["a refocused home is pending", "refocus", false],
    ["a foreground return is pending", "foreground", false],
    ["a refocused home failed", "refocus", true],
  ] as const)(
    "is not shown while the read of %s",
    async (_caseName, start, fails) => {
      const appState = trackAppState();
      const first = reading("Aviso antigo", 0);
      const { app, home, list } = await appWithSharedReading(first);
      expect(app.state("list")).toEqual(shown(first));
      expect(list.source).not.toHaveBeenCalled();
      await app.close("list");

      if (start === "refocus") {
        await app.close("home");
        await app.open("home-again", { source: home.source });
      } else {
        await act(async () => {
          appState.emit("background");
          appState.emit("active");
        });
      }
      expect(home.source).toHaveBeenCalledTimes(2);
      if (fails) {
        await act(async () => home.call(1).reject(new Error("HTTP 500")));
      }
      await app.open("list", { source: list.source, reuseSharedReading: true });

      expect(list.source).toHaveBeenCalledTimes(1);
      expect(app.state("list")).toEqual({ status: "loading" });
    },
  );

  it("is left alone by a home that is not focused", async () => {
    const first = reading("Aviso", 0);
    const { app, home, list } = await appWithSharedReading(first);
    await app.close("list");
    await app.close("home");
    setConnection(false);
    await app.open("hidden", { source: home.source, active: false });
    setConnection(true);
    await app.refresh();

    await app.open("list", { source: list.source, reuseSharedReading: true });

    expect(app.state("list")).toEqual(shown(first));
    expect(list.source).not.toHaveBeenCalled();
  });

  it("is discarded when the list loses the connection", async () => {
    const first = reading("Aviso antigo", 0);
    const { app, list } = await appWithSharedReading(first);
    expect(app.state("list")).toEqual(shown(first));
    await app.close("home");

    setConnection(false);
    await app.refresh();
    expect(app.state("list")).toEqual({ status: "offline" });
    await app.close("list");
    setConnection(true);
    await app.open("list-again", {
      source: list.source,
      reuseSharedReading: true,
    });

    expect(list.source).toHaveBeenCalledTimes(1);
    expect(app.state("list-again")).toEqual({ status: "loading" });
  });

  it("is read again by the open list when the connection returns", async () => {
    const first = reading("Aviso antigo", 0);
    const { app, list } = await appWithSharedReading(first);
    await app.close("home");
    setConnection(false);
    await app.refresh();
    expect(list.source).not.toHaveBeenCalled();

    setConnection(true);
    await app.refresh();

    expect(list.source).toHaveBeenCalledTimes(1);
  });

  it("is updated by a foreground return and a retry in the list", async () => {
    const appState = trackAppState();
    const first = reading("Aviso antigo", 0);
    const second = reading("Aviso novo", 5);
    const third = reading("Aviso mais novo", 10);
    const { app, list } = await appWithSharedReading(first);
    await app.close("home");

    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });
    // The list keeps what it shows while its own refresh is pending.
    expect(app.state("list")).toEqual(shown(first));
    await act(async () => list.call(0).resolve(second));
    await app.close("list");
    await app.open("list", { source: list.source, reuseSharedReading: true });
    expect(app.state("list")).toEqual(shown(second));
    expect(list.source).toHaveBeenCalledTimes(1);

    await act(async () => {
      appState.emit("background");
      appState.emit("active");
    });
    await act(async () => list.call(1).reject(new Error("HTTP 500")));
    await act(async () => app.result("list").retry());
    await act(async () => list.call(2).resolve(third));
    await app.close("list");
    await app.open("list", { source: list.source, reuseSharedReading: true });

    expect(app.state("list")).toEqual(shown(third));
    expect(list.source).toHaveBeenCalledTimes(3);
  });

  it.each([
    ["is shown just under 5 minutes old", 5 * 60 * 1000 - 1, false],
    ["is read again at 5 minutes old", 5 * 60 * 1000, true],
    ["is read again when dated after the device clock", -1, true],
  ] as const)("%s", async (_caseName, ageMs, readsAgain) => {
    const first = reading("Aviso", 0);
    const { app, list } = await appWithSharedReading(first);
    await app.close("list");
    jest.spyOn(Date, "now").mockReturnValue(first.fetchedAt.getTime() + ageMs);

    await app.open("list", { source: list.source, reuseSharedReading: true });

    expect(list.source).toHaveBeenCalledTimes(readsAgain ? 1 : 0);
    expect(app.state("list")).toEqual(
      readsAgain ? { status: "loading" } : shown(first),
    );
  });

  it("ends with the authenticated tree", async () => {
    const first = reading("Aviso da sessão anterior", 0);
    const { app, list } = await appWithSharedReading(first);
    expect(app.state("list")).toEqual(shown(first));
    await app.unmount();

    const next = await mountApp();
    await next.open("list", { source: list.source, reuseSharedReading: true });

    expect(list.source).toHaveBeenCalledTimes(1);
    expect(next.state("list")).toEqual({ status: "loading" });
  });

  it.each([
    ["succeeds", false],
    ["fails", true],
  ])(
    "stays with the newest read when an older one %s late",
    async (_caseName, fails) => {
      const older = manualSource();
      const newer = manualSource();
      const list = manualSource();
      const app = await mountApp();
      await app.open("older", { source: older.source });
      await app.open("newer", { source: newer.source });
      const newest = reading("Aviso novo", 5);

      await act(async () => newer.call(0).resolve(newest));
      await act(async () => {
        if (fails) older.call(0).reject(new Error("timeout"));
        else older.call(0).resolve(reading("Aviso antigo", 0));
      });
      await app.open("list", { source: list.source, reuseSharedReading: true });

      expect(app.state("list")).toEqual(shown(newest));
      expect(list.source).not.toHaveBeenCalled();
      expect(session.write).not.toHaveBeenCalled();
      expect(figures.write).not.toHaveBeenCalled();
    },
  );
});
