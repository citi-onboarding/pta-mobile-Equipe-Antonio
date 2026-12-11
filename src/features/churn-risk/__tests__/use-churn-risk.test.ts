import { act, renderHook, waitFor } from "@test/render";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { setConnection } from "@test/mocks/connection";
import { manualAsync } from "@test/mocks/manual-async";

import { env } from "@/config/env";
import { bindHttpSession, HttpError } from "@/services/http";

import { getChurnRisk } from "../api/get-churn-risk";
import { useChurnRisk } from "../hooks/use-churn-risk";
import type {
  ChurnRiskReading,
  ChurnRiskRecord,
  ChurnRiskSource,
  RiskBand,
} from "../types";

const fetchMock = mockFetch();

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
  const signals: (AbortSignal | undefined)[] = [];
  const source: ChurnRiskSource = jest.fn((signal) => {
    signals.push(signal);
    return fn();
  });
  return { source, read: call, signals };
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

  it("uses portal counts instead of counts from the validated records", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).resolve({
        records: [record("h", "high")],
        rejected: 1,
        isSample: false,
        summary: {
          source: "model",
          scoredOn: "2026-12-07",
          counts: { high: 9, medium: 14 },
        },
      });
    });

    const { state } = result.current;
    expect(state.status).toBe("success");
    if (state.status !== "success") return;
    expect(state.counts).toEqual({ high: 9, medium: 14 });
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

  it.failing(
    "lists as many high-risk customers as it counts when one has no seller (S3-44-A1)",
    async () => {
      const customer = {
        companyName: "Comercial Exemplo",
        seller: "Helena",
        band: "high",
        mainReason: "comprou menos",
      };
      fetchMock.mockResolvedValueOnce(
        jsonResponse({
          source: "model",
          scoredOn: "2026-12-07",
          counts: { high: 3, medium: 0 },
          customers: [
            { ...customer, customerCode: "C-001" },
            { ...customer, customerCode: "C-002", seller: "" },
            { ...customer, customerCode: "C-003" },
          ],
        }),
      );
      const unbind = bindHttpSession("manager", jest.fn());

      try {
        const { result } = await renderHook(() => useChurnRisk(getChurnRisk));
        await waitFor(() =>
          expect(result.current.state.status).toBe("success"),
        );

        const { state } = result.current;
        if (state.status !== "success") return;
        expect(state.counts.high).toBe(3);
        expect(state.records.filter((r) => r.band === "high")).toHaveLength(3);
      } finally {
        unbind();
      }
    },
  );

  it("leaves an unauthorized read to the session, with no error state", async () => {
    const { source, read } = manualSource();
    const { result } = await renderHook(() => useChurnRisk(source));

    await act(async () => {
      read(0).reject(new HttpError(401, "Unauthorized"));
    });

    expect(result.current.state).toEqual({ status: "loading" });
  });

  it("aborts the pending read when it unmounts", async () => {
    const { source, signals } = manualSource();
    const { unmount } = await renderHook(() => useChurnRisk(source));

    await unmount();

    expect(signals[0]?.aborted).toBe(true);
  });

  describe("portal connectivity", () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it("does not read while offline and reads again after reconnecting", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(false);
      const { source, read } = manualSource();
      const { result, rerender } = await renderHook(() => useChurnRisk(source));

      expect(result.current.state).toEqual({ status: "offline" });
      expect(source).not.toHaveBeenCalled();

      await act(async () => {
        setConnection(true);
        rerender(undefined);
      });

      expect(source).toHaveBeenCalledTimes(1);
      await act(async () => {
        read(0).resolve({
          records: [record("h", "high")],
          rejected: 0,
          isSample: false,
        });
      });
      expect(result.current.state.status).toBe("success");
    });

    it("clears and aborts the active list when the connection drops", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(true);
      const { source, read, signals } = manualSource();
      const { result, rerender } = await renderHook(() => useChurnRisk(source));

      expect(source).toHaveBeenCalledTimes(1);
      expect(signals[0]).toBeInstanceOf(AbortSignal);

      await act(async () => {
        read(0).resolve({
          records: [record("visible", "high")],
          rejected: 0,
          isSample: false,
        });
      });
      expect(result.current.state.status).toBe("success");

      await act(async () => {
        setConnection(false);
        rerender(undefined);
      });

      expect(result.current.state).toEqual({ status: "offline" });
      expect(signals[0]?.aborted).toBe(true);

      await act(async () => {
        setConnection(true);
        rerender(undefined);
      });
      expect(source).toHaveBeenCalledTimes(2);
      expect(result.current.state).toEqual({ status: "loading" });
    });

    it("does not restore an earlier error after reconnecting", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(true);
      const { source, read } = manualSource();
      const { result, rerender } = await renderHook(() => useChurnRisk(source));

      await act(async () => {
        read(0).reject(new Error("network"));
      });
      expect(result.current.state).toEqual({ status: "error" });

      await act(async () => {
        setConnection(false);
        rerender(undefined);
      });
      await act(async () => {
        setConnection(true);
        rerender(undefined);
      });

      expect(source).toHaveBeenCalledTimes(2);
      expect(result.current.state).toEqual({ status: "loading" });
    });

    it("ignores a pending response after going offline", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(true);
      const { source, read } = manualSource();
      const { result, rerender } = await renderHook(() => useChurnRisk(source));

      await act(async () => {
        setConnection(false);
        rerender(undefined);
      });
      expect(result.current.state).toEqual({ status: "offline" });

      await act(async () => {
        read(0).resolve({
          records: [record("late", "high")],
          rejected: 0,
          isSample: false,
        });
      });

      expect(result.current.state).toEqual({ status: "offline" });
    });

    it("does not read on retry while offline", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(false);
      const { source } = manualSource();
      const { result } = await renderHook(() => useChurnRisk(source));

      await act(async () => {
        result.current.retry();
      });

      expect(source).not.toHaveBeenCalled();
      expect(result.current.state).toEqual({ status: "offline" });
    });

    it("reads while connectivity is unknown", async () => {
      jest.replaceProperty(env, "hasConfiguredApi", true);
      setConnection(null);
      const { source } = manualSource();

      await renderHook(() => useChurnRisk(source));

      expect(source).toHaveBeenCalledTimes(1);
    });
  });
});
