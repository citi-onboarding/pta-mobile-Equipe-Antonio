import { act, renderHook } from "@test/render";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskReading, ChurnRiskRecord, RiskBand } from "../types";

function record(id: string, band: RiskBand): ChurnRiskRecord {
  return {
    customer: { id, name: `Cliente ${id}`, isActive: true },
    seller: { id: "seller-1", name: "Vendedora" },
    band,
    reason: `motivo de ${id}`,
    calculatedOn: "2026-11-23",
  };
}

type Read = {
  promise: Promise<ChurnRiskReading>;
  resolve: (reading: ChurnRiskReading) => void;
  reject: (error: unknown) => void;
};

function pendingRead(): Read {
  let resolve!: Read["resolve"];
  let reject!: Read["reject"];
  const promise = new Promise<ChurnRiskReading>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  // Settling a read nobody awaits yet must not raise an unhandled rejection.
  promise.catch(() => {});
  return { promise, resolve, reject };
}

/**
 * A source whose reads stay pending until the test settles them by hand:
 * no network, no timers, no delay. `read(n)` is the n-th call's read, so a
 * test can settle it whether or not the hook has started it yet.
 */
function manualSource() {
  const reads: Read[] = [];
  const read = (index: number) => (reads[index] ??= pendingRead());
  let calls = 0;
  const source = jest.fn(() => read(calls++).promise);
  return { source, read };
}

const ids = (records: ChurnRiskRecord[]) => records.map((r) => r.customer.id);

describe("useChurnRisk", () => {
  it("starts a read and reports loading while it is pending", async () => {
    const { source } = manualSource();

    const { result } = await renderHook(() => useChurnRisk(source));

    expect(source).toHaveBeenCalledTimes(1);
    expect(result.current.state).toEqual({ status: "loading" });
  });

  it("shows the selected records, their counts and the sample flag on success", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).resolve({
        records: [
          record("m", "medium"),
          record("h", "high"),
          record("l", "low"),
        ],
        isSample: true,
      });
    });

    const { state } = result.current;
    expect(state.status).toBe("success");
    if (state.status !== "success") return;
    expect(ids(state.records)).toEqual(["h", "m"]);
    expect(state.counts).toEqual({ high: 1, medium: 1 });
    expect(state.isSample).toBe(true);
  });

  it("succeeds with an empty list when no customer is eligible", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).resolve({ records: [record("l", "low")], isSample: false });
    });

    expect(result.current.state).toEqual({
      status: "success",
      records: [],
      counts: { high: 0, medium: 0 },
      isSample: false,
    });
  });

  it("reports an error without the source's technical details", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).reject(new Error("HTTP 500 at /api/v1/churn-risk"));
    });

    expect(result.current.state).toEqual({ status: "error" });
  });

  it("loads again on retry and replaces the error with the records", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));
    await act(async () => {
      read(0).reject(new Error("offline"));
    });

    await act(async () => {
      result.current.retry();
    });

    expect(source).toHaveBeenCalledTimes(2);
    expect(result.current.state).toEqual({ status: "loading" });

    await act(async () => {
      read(1).resolve({ records: [record("h", "high")], isSample: true });
    });

    const { state } = result.current;
    expect(state.status).toBe("success");
    if (state.status !== "success") return;
    expect(ids(state.records)).toEqual(["h"]);
  });

  it("shows the error again when the retry fails too", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));
    await act(async () => {
      read(0).reject(new Error("offline"));
    });
    await act(async () => {
      result.current.retry();
    });

    await act(async () => {
      read(1).reject(new Error("still offline"));
    });

    expect(result.current.state).toEqual({ status: "error" });
  });

  it("ignores a read that finishes after a newer one", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));
    await act(async () => {
      result.current.retry();
    });

    await act(async () => {
      read(1).resolve({ records: [record("newer", "high")], isSample: true });
    });
    await act(async () => {
      read(0).resolve({ records: [record("older", "high")], isSample: true });
    });

    const { state } = result.current;
    expect(state.status).toBe("success");
    if (state.status !== "success") return;
    expect(ids(state.records)).toEqual(["newer"]);
  });

  it("ignores an older read that fails after a newer one succeeded", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));
    await act(async () => {
      result.current.retry();
    });

    await act(async () => {
      read(1).resolve({ records: [record("newer", "high")], isSample: true });
    });
    await act(async () => {
      read(0).reject(new Error("timeout"));
    });

    expect(result.current.state.status).toBe("success");
  });
});
