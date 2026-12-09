import * as schemaModule from "../schemas";

type ParseNotices = (input: unknown) => {
  asOf: string;
  notices: {
    kind: string;
    title: string;
    detail: string;
    referenceDate: string;
  }[];
  rejected: number;
};

const parseNotices = (
  schemaModule as unknown as { parseNotices?: ParseNotices }
).parseNotices;

const first = {
  kind: "contract_notice",
  title: "Prazo de aviso de contrato",
  detail: "Contrato DEMO-031 de Obras Exemplo: avisar até 20/12/2026.",
  referenceDate: "2026-12-20",
  link: "/contratos",
};

const second = {
  kind: "order_waiting_finance",
  title: "Pedido aguardando o financeiro",
  detail:
    "Pedido de R$ 18.400,00 de Comercial Exemplo, vendedor Vendedor Exemplo, aguarda o financeiro desde 03/12/2026.",
  referenceDate: "2026-12-03",
  link: "/pedidos/order-1",
};

const envelope = (notices: unknown[]) => ({
  asOf: "2026-12-08",
  notices,
});

const expectedNotice = ({
  kind,
  title,
  detail,
  referenceDate,
}: typeof first) => ({
  kind,
  title,
  detail,
  referenceDate,
});

describe("parseNotices", () => {
  it("keeps valid notices in server order and drops unused fields", () => {
    expect(parseNotices).toEqual(expect.any(Function));
    expect(parseNotices?.(envelope([first, second]))).toEqual({
      asOf: "2026-12-08",
      notices: [expectedNotice(first), expectedNotice(second)],
      rejected: 0,
    });
  });

  it("keeps valid notices and counts each invalid notice", () => {
    const unknownKind = { ...first, kind: "new_notice_kind" };
    const blankDetail = { ...second, detail: " \n " };
    const invalidDate = { ...first, referenceDate: "2026-02-30" };

    expect(parseNotices).toEqual(expect.any(Function));
    expect(
      parseNotices!(
        envelope([first, unknownKind, second, blankDetail, invalidDate]),
      ),
    ).toEqual({
      asOf: "2026-12-08",
      notices: [expectedNotice(first), expectedNotice(second)],
      rejected: 3,
    });
  });

  it.each([
    ["HTML text", "<html>notices</html>"],
    ["a missing notices list", { asOf: "2026-12-08" }],
    ["a non-list notices value", envelope({} as unknown as unknown[])],
    ["an invalid asOf date", { asOf: "2026-02-30", notices: [] }],
  ])("throws for %s", (_, input) => {
    expect(parseNotices).toEqual(expect.any(Function));
    expect(() => parseNotices!(input)).toThrow();
  });
});
