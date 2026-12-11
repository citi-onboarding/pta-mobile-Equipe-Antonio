import {
  AGENDA_LIMIT,
  handledCount,
  openSubjectsLine,
  rankAgenda,
  shownOfTotal,
  signalSentence,
  talkMessage,
  type AgendaContract,
  type AgendaOverdueCustomer,
} from "../agenda";

/**
 * The same cases the web portal uses for its weekly agenda
 * (pta-web `src/app/dashboard/agenda.test.ts`), without the finance queue,
 * which only finance reads.
 */
function contract(
  code: string,
  situation: AgendaContract["situation"],
  noticeDeadline = "2026-11-09",
  number = `CT-${code}`,
): AgendaContract {
  return {
    number,
    customer: { code, companyName: `Company ${code}` },
    endsOn: "2027-01-09",
    noticeDeadline,
    situation,
    hasAmendment: false,
  };
}

function overdue(
  code: string,
  maxDaysOverdue: number,
  seller = `Seller of ${code}`,
): AgendaOverdueCustomer {
  return {
    customerCode: code,
    companyName: `Company ${code}`,
    seller,
    state: "PE",
    overdueCents: 150_000,
    maxDaysOverdue,
    receivables: [
      {
        number: 1,
        amountCents: 100_000,
        dueOn: "2026-11-01",
        daysOverdue: maxDaysOverdue,
      },
      { number: 2, amountCents: 50_000, dueOn: "2026-11-20", daysOverdue: 3 },
    ],
  };
}

const codes = (matters: { customerCode: string }[]) =>
  matters.map((matter) => matter.customerCode);

describe("rankAgenda", () => {
  it("groups signals by customer and orders passed deadline, two signals, near deadline, overdue", () => {
    const agenda = rankAgenda({
      contracts: [
        contract("EX-C44", "notice_overdue"),
        contract("C-1", "notify_by", "2026-12-20"),
        contract("C-9", "on_track"),
        contract("C-8", "expired"),
        contract("C-6", "renewed_automatically"),
        contract("C-7", "notify_by", "2026-12-15"),
      ],
      overdue: [overdue("C-3", 44), overdue("C-1", 20)],
    });

    expect(codes(agenda)).toEqual(["EX-C44", "C-1", "C-7", "C-3"]);
    expect(agenda[0]).toEqual({
      customerCode: "EX-C44",
      companyName: "Company EX-C44",
      signals: [expect.objectContaining({ situation: "notice_overdue" })],
    });
    expect(agenda[1]!.seller).toBe("Seller of C-1");
    expect(agenda[1]!.signals.map((signal) => signal.kind)).toEqual([
      "contract",
      "overdue",
    ]);
  });

  it("keeps the most urgent contract of a customer", () => {
    const [matter] = rankAgenda({
      contracts: [
        contract("C-1", "notify_by", "2026-12-01", "A"),
        contract("C-1", "notice_overdue", "2026-11-30", "B"),
        contract("C-1", "notice_overdue", "2026-11-10", "C"),
      ],
    });
    expect(matter!.signals).toEqual([
      expect.objectContaining({ number: "C", situation: "notice_overdue" }),
    ]);
  });

  it("ranks every subject by the longest delay, so the count is taken before the cut", () => {
    const agenda = rankAgenda({
      overdue: [3, 50, 9, 44, 1, 12, 30, 7].map((days, index) =>
        overdue(`C-${index}`, days),
      ),
    });
    expect(agenda).toHaveLength(8);
    expect(AGENDA_LIMIT).toBe(5);
    expect(codes(agenda.slice(0, AGENDA_LIMIT))).toEqual([
      "C-1",
      "C-3",
      "C-6",
      "C-5",
      "C-2",
    ]);
  });

  it("breaks ties by the earlier deadline, then by company name and code", () => {
    const agenda = rankAgenda({
      contracts: [
        contract("C-2", "notify_by", "2026-12-20"),
        contract("C-1", "notify_by", "2026-12-10"),
      ],
      overdue: [
        { ...overdue("B-2", 5), companyName: "Beta" },
        { ...overdue("B-1", 5), companyName: "Beta" },
        { ...overdue("A-9", 5), companyName: "Alfa" },
      ],
    });
    expect(codes(agenda)).toEqual(["C-1", "C-2", "A-9", "B-1", "B-2"]);
  });

  it("takes the seller of a contract from the overdue list, or leaves it out", () => {
    const agenda = rankAgenda({
      contracts: [
        contract("C-1", "notice_overdue"),
        contract("C-2", "notice_overdue", "2026-11-10"),
      ],
      overdue: [overdue("C-1", 4, "Lívia Prado")],
    });
    expect(agenda[0]).toMatchObject({
      customerCode: "C-1",
      seller: "Lívia Prado",
    });
    expect(agenda[1]).not.toHaveProperty("seller");
  });

  it("returns nothing without signals", () => {
    expect(rankAgenda({ contracts: [contract("C-1", "on_track")] })).toEqual(
      [],
    );
  });
});

describe("signalSentence", () => {
  it("writes each signal from its data", () => {
    const [passed, near, late] = [
      ...rankAgenda({ contracts: [contract("C-1", "notice_overdue")] }),
      ...rankAgenda({
        contracts: [contract("C-2", "notify_by", "2026-12-20")],
      }),
      ...rankAgenda({ overdue: [overdue("C-3", 1)] }),
    ].map((matter) => signalSentence(matter.signals[0]!));

    expect(passed).toEqual({
      text: "O prazo para avisar sobre a renovação venceu em 09/11/2026. O contrato CT-C-1 termina em 09/01/2027.",
    });
    expect(near!.text).toBe(
      "O prazo para avisar sobre a renovação vence em 20/12/2026. O contrato CT-C-2 termina em 09/01/2027.",
    );
    expect(late).toEqual({
      text: "Tem R$ 1.500,00 vencidos; o título mais antigo venceu há 1 dia.",
      detail: "2 títulos vencidos",
    });
  });
});

describe("talkMessage", () => {
  it("names only the company and the subjects, without amounts or numbers", () => {
    const [matter] = rankAgenda({
      contracts: [contract("C-1", "notice_overdue", "2026-11-09", "CF-2024")],
      overdue: [
        {
          ...overdue("C-1", 79, "Lívia Prado"),
          companyName: "Elétrica Exemplo Ltda",
        },
      ],
    });
    const text = talkMessage({ ...matter!, seller: "Lívia Prado" });

    expect(text).toBe(
      "Lívia Prado, sobre o cliente Elétrica Exemplo Ltda: o prazo para avisar sobre a renovação do contrato venceu e há pagamentos em atraso. Consegue falar com eles esta semana e me contar como foi?",
    );
    expect(text).not.toMatch(/R\$|\d/);
  });

  it("speaks of a near deadline alone", () => {
    const [matter] = rankAgenda({
      contracts: [contract("C-2", "notify_by", "2026-12-20")],
    });
    expect(talkMessage({ ...matter!, seller: "S" })).toBe(
      "S, sobre o cliente Company C-2: o prazo para avisar sobre a renovação do contrato está perto de vencer. Consegue falar com eles esta semana e me contar como foi?",
    );
  });
});

describe("counts", () => {
  it("writes the line under the greeting only for open subjects", () => {
    expect(openSubjectsLine(0)).toBeUndefined();
    expect(openSubjectsLine(1)).toBe("1 assunto pede a sua atenção.");
    expect(openSubjectsLine(3)).toBe("3 assuntos pedem a sua atenção.");
  });

  it("says how many subjects wait beyond the ones shown", () => {
    expect(shownOfTotal(5, 5)).toBeUndefined();
    expect(shownOfTotal(5, 31)).toBe("Os 5 mais urgentes de 31 assuntos.");
  });

  it("counts handled subjects", () => {
    expect(handledCount(0, 5)).toBe("0 de 5 tratados");
    expect(handledCount(1, 1)).toBe("1 de 1 tratado");
  });
});
