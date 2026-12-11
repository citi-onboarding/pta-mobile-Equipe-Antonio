import { jsonResponse, mockFetch } from "@test/mocks/http";

import { bindHttpSession, HttpError } from "@/services/http";

import { getChurnRisk } from "../api/get-churn-risk";

const fetchMock = mockFetch();

const customer = {
  customerCode: "C-001",
  companyName: "Comercial Exemplo Trinta e Um",
  seller: "Helena",
  segment: "varejo",
  band: "high",
  mainReason: "comprou menos",
  lastPurchaseOn: "2026-11-20",
  revenue12mCents: 100_000,
  contactedAt: null,
};

const responseBody = {
  asOf: "2026-12-07",
  source: "model",
  scoredOn: "2026-12-07",
  counts: { high: 1, medium: 0 },
  customers: [customer],
};

describe("getChurnRisk", () => {
  it("reads and adapts the authenticated portal response", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(responseBody));
    const onUnauthorized = jest.fn();
    const unbind = bindHttpSession("manager-session", onUnauthorized);

    try {
      const reading = await getChurnRisk();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://distrilux.example.test/api/v1/churn-risk",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer manager-session",
          }),
        }),
      );
      expect(reading).toEqual({
        isSample: false,
        rejected: 0,
        summary: {
          source: "model",
          scoredOn: "2026-12-07",
          counts: { high: 1, medium: 0 },
        },
        records: [
          {
            customer: {
              id: "C-001",
              name: "Comercial Exemplo Trinta e Um",
              isActive: true,
            },
            seller: { id: "Helena", name: "Helena" },
            band: "high",
            reason: "comprou menos",
            calculatedOn: "2026-12-07",
          },
        ],
      });
      expect(onUnauthorized).not.toHaveBeenCalled();
    } finally {
      unbind();
    }
  });

  it("omits invalid records and preserves valid low-risk records", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...responseBody,
        counts: { high: 9, medium: 14 },
        customers: [
          customer,
          { ...customer, customerCode: "C-002", companyName: "  " },
          null,
          { ...customer, customerCode: "C-003", mainReason: undefined },
          { ...customer, customerCode: "C-004", band: "critical" },
          { ...customer, customerCode: "C-005", band: "low" },
        ],
      }),
    );
    const unbind = bindHttpSession("manager-session", jest.fn());

    try {
      const reading = await getChurnRisk();

      expect(reading.records).toHaveLength(2);
      expect(reading.records.map((record) => record.band)).toEqual([
        "high",
        "low",
      ]);
      expect(reading.rejected).toBe(4);
      expect(reading.summary?.counts).toEqual({ high: 9, medium: 14 });
    } finally {
      unbind();
    }
  });

  it.each([
    ["missing counts", { ...responseBody, counts: undefined }],
    ["a negative count", { ...responseBody, counts: { high: -1, medium: 0 } }],
    ["an unknown source", { ...responseBody, source: "heuristic" }],
    ["an invalid scoring date", { ...responseBody, scoredOn: "2026-02-30" }],
    ["a non-list customer collection", { ...responseBody, customers: null }],
  ])("rejects an invalid envelope with %s", async (_caseName, body) => {
    fetchMock.mockResolvedValueOnce(jsonResponse(body));
    const unbind = bindHttpSession("manager-session", jest.fn());

    try {
      await expect(getChurnRisk()).rejects.toThrow();
    } finally {
      unbind();
    }
  });

  const answer = (body: unknown, status = 200) => {
    fetchMock.mockResolvedValueOnce(jsonResponse(body, { status }));
    const onUnauthorized = jest.fn();
    return {
      onUnauthorized,
      unbind: bindHttpSession("manager", onUnauthorized),
    };
  };

  it.each([
    ["no seller field", { ...customer, seller: undefined }],
    ["a numeric seller", { ...customer, seller: 7 }],
  ])("leaves out and counts a record with %s", async (_caseName, broken) => {
    const { unbind } = answer({ ...responseBody, customers: [broken] });

    try {
      const reading = await getChurnRisk();

      expect(reading.records).toEqual([]);
      expect(reading.rejected).toBe(1);
    } finally {
      unbind();
    }
  });

  it.failing.each(["", "   ", null])(
    "S3-44-A1: lists a customer whose seller is %j as 'Sem vendedor'",
    async (seller) => {
      const { unbind } = answer({
        ...responseBody,
        counts: { high: 3, medium: 0 },
        customers: [
          customer,
          { ...customer, customerCode: "C-002", seller },
          { ...customer, customerCode: "C-003" },
        ],
      });

      try {
        const reading = await getChurnRisk();

        expect(reading.records).toHaveLength(3);
        expect(reading.rejected).toBe(0);
        expect(reading.records[1]?.seller.name).toBe("Sem vendedor");
      } finally {
        unbind();
      }
    },
  );

  it("ends the session and rejects on a 401", async () => {
    const { onUnauthorized, unbind } = answer({}, 401);

    try {
      await expect(getChurnRisk()).rejects.toMatchObject({ status: 401 });
      expect(onUnauthorized).toHaveBeenCalledTimes(1);
    } finally {
      unbind();
    }
  });

  it.each([403, 500])(
    "rejects an HTTP %i without falling back to sample records",
    async (status) => {
      const { unbind } = answer({}, status);

      try {
        await expect(getChurnRisk()).rejects.toBeInstanceOf(HttpError);
      } finally {
        unbind();
      }
    },
  );

  it("returns an empty reading when no customer is listed", async () => {
    const { unbind } = answer({
      ...responseBody,
      counts: { high: 0, medium: 0 },
      customers: [],
    });

    try {
      await expect(getChurnRisk()).resolves.toMatchObject({
        records: [],
        rejected: 0,
        isSample: false,
      });
    } finally {
      unbind();
    }
  });

  it("keeps the days rule as the source of the scores", async () => {
    const { unbind } = answer({ ...responseBody, source: "days_rule" });

    try {
      const reading = await getChurnRisk();

      expect(reading.summary?.source).toBe("days_rule");
    } finally {
      unbind();
    }
  });
});
