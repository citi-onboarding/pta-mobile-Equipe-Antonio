import { act, renderHook } from "@test/render";
import { manualAsync } from "@test/mocks/manual-async";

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

function manualSource() {
  const { fn, call } = manualAsync<ChurnRiskReading>();
  return { source: fn, read: call };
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
        rejected: 0,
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
      read(0).resolve({
        records: [record("l", "low")],
        rejected: 0,
        isSample: false,
      });
    });

    expect(result.current.state).toEqual({
      status: "success",
      records: [],
      counts: { high: 0, medium: 0 },
      rejected: 0,
      isSample: false,
    });
  });

  it("carries the number of records the source left out", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).resolve({
        records: [record("h", "high")],
        rejected: 3,
        isSample: false,
      });
    });

    const { state } = result.current;
    expect(state.status).toBe("success");
    if (state.status !== "success") return;
    expect(state.rejected).toBe(3);
    expect(ids(state.records)).toEqual(["h"]);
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
      read(1).resolve({
        records: [record("h", "high")],
        rejected: 0,
        isSample: true,
      });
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
      read(1).resolve({
        records: [record("newer", "high")],
        rejected: 0,
        isSample: true,
      });
    });
    await act(async () => {
      read(0).resolve({
        records: [record("older", "high")],
        rejected: 0,
        isSample: true,
      });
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
      read(1).resolve({
        records: [record("newer", "high")],
        rejected: 0,
        isSample: true,
      });
    });
    await act(async () => {
      read(0).reject(new Error("timeout"));
    });

    expect(result.current.state.status).toBe("success");
  });

  it("reports an error when the reading has no list of records", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).resolve({ isSample: false } as ChurnRiskReading);
    });

    expect(result.current.state).toEqual({ status: "error" });
  });

  // Defence in depth for the date only (design D4 of
  // churn-risk-record-validation): a bad date from a source that skips
  // parseChurnRiskRecords fails the read instead of breaking the row.
  it("fails the read when a source skips the record check and hands over a listed record with a bad date", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).resolve({
        records: [
          { ...record("h", "high"), calculatedOn: "2026-11-23T00:00:00Z" },
        ],
        rejected: 0,
        isSample: false,
      });
    });

    expect(result.current.state).toEqual({ status: "error" });
  });

  it("succeeds when only records it does not list have bad dates", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));
    const inactive = record("i", "high");

    await act(async () => {
      read(0).resolve({
        records: [
          record("h", "high"),
          { ...record("l", "low"), calculatedOn: "23/11/2026" },
          {
            ...inactive,
            customer: { ...inactive.customer, isActive: false },
            calculatedOn: "23/11/2026",
          },
        ],
        rejected: 0,
        isSample: false,
      });
    });

    const { state } = result.current;
    expect(state.status).toBe("success");
    if (state.status !== "success") return;
    expect(ids(state.records)).toEqual(["h"]);
  });
});
