import * as apiModule from "../api/get-notices";
import { SAMPLE_NOTICES } from "../sample-data";

import { jsonResponse, mockFetch } from "@test/mocks/http";
import { mockSecureStore } from "@test/mocks/secure-store";

import { env } from "@/config/env";

type GetNotices = (signal?: AbortSignal) => Promise<{
  notices: { title: string; detail: string }[];
  rejected: number;
  isSample: boolean;
  fetchedAt: Date;
}>;

const getNotices = (apiModule as unknown as { getNotices?: GetNotices })
  .getNotices;
const fetchMock = mockFetch();
const { figures, session } = mockSecureStore();
const originalHasConfiguredApi = env.hasConfiguredApi;

afterEach(() => {
  env.hasConfiguredApi = originalHasConfiguredApi;
});

const response = {
  asOf: "2026-12-08",
  notices: [
    {
      kind: "contract_notice",
      title: "Prazo de aviso de contrato",
      detail: "Contrato DEMO-031 de Obras Exemplo: avisar até 20/12/2026.",
      referenceDate: "2026-12-20",
      link: "/contratos",
    },
    {
      kind: "order_waiting_finance",
      title: "Pedido aguardando o financeiro",
      detail:
        "Pedido de R$ 18.400,00 de Comercial Exemplo, vendedor Vendedor Exemplo, aguarda o financeiro desde 03/12/2026.",
      referenceDate: "2026-12-03",
      link: "/pedidos/order-1",
    },
  ],
};

describe("SAMPLE_NOTICES", () => {
  it("keeps sample notices free of real contract numbers and in the server format", () => {
    for (const notice of SAMPLE_NOTICES.notices) {
      expect(notice.detail).not.toContain("CF-");
    }
    const waiting = SAMPLE_NOTICES.notices.find(
      (notice) => notice.kind === "order_waiting_finance",
    );
    expect(waiting?.detail).toMatch(
      /^Pedido de R\$ .+ de .+, vendedor .+, aguarda o financeiro desde \d{2}\/\d{2}\/\d{4}\.$/,
    );
  });
});

describe("getNotices", () => {
  it("uses validated sample notices only when the API is not configured", async () => {
    expect(getNotices).toEqual(expect.any(Function));
    jest.replaceProperty(env, "hasConfiguredApi", false);

    const reading = await getNotices!();

    expect(reading.isSample).toBe(true);
    expect(reading.rejected).toBe(0);
    expect(reading.notices).toHaveLength(2);
    expect(
      reading.notices.every((notice) => notice.detail.includes("Exemplo")),
    ).toBe(true);
    expect(reading.fetchedAt).toEqual(expect.any(Date));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reads the configured notices endpoint and validates the response", async () => {
    expect(getNotices).toEqual(expect.any(Function));
    jest.replaceProperty(env, "hasConfiguredApi", true);
    fetchMock.mockResolvedValueOnce(jsonResponse(response));

    const reading = await getNotices!();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/notices"),
      expect.objectContaining({ method: "GET" }),
    );
    expect(reading.isSample).toBe(false);
    expect(reading.notices.map((notice) => notice.title)).toEqual(
      response.notices.map((notice) => notice.title),
    );
  });

  it("does not fall back to samples after a configured request fails", async () => {
    expect(getNotices).toEqual(expect.any(Function));
    jest.replaceProperty(env, "hasConfiguredApi", true);
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));

    await expect(getNotices!()).rejects.toThrow();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not write notice data to device storage", async () => {
    jest.replaceProperty(env, "hasConfiguredApi", false);

    await getNotices!();

    expect(session.write).not.toHaveBeenCalled();
    expect(figures.write).not.toHaveBeenCalled();
  });
});
