/**
 * Example weekly revenue, oldest first, ending with the last closed week. No
 * reading supplies this history yet. The range is the middle half of the
 * twelve weeks before the last one.
 */
export function getSampleRevenueHistory() {
  return {
    weeksCents: [
      15000000, 11800000, 13100000, 12200000, 13400000, 18800000, 16100000,
      15800000, 15700000, 19600000, 18300000, 20500000, 17200000,
    ],
    rangeCents: { low: 13325000, high: 18425000 },
  };
}

export type AgendaSubject = {
  id: string;
  signals: readonly { label: string; tone: "warn" | "bad" }[];
  customer: string;
  seller: string;
  reason: string;
  message: string;
};

/**
 * Example subjects in a provisional order: deadlines, then customers out of
 * rhythm, then overdue amounts. No reading supplies the agenda yet.
 */
export function getSampleAgenda(): readonly AgendaSubject[] {
  return [
    {
      id: "contract",
      signals: [{ label: "Prazo de aviso próximo", tone: "warn" }],
      customer: "Construtora Horizonte Exemplo",
      seller: "Patrícia",
      reason:
        "O prazo para avisar sobre a renovação do contrato vence em poucos dias.",
      message:
        "Patrícia, o prazo para avisar sobre a renovação do contrato da Construtora Horizonte Exemplo vence em poucos dias. Consegue falar com eles?",
    },
    {
      id: "rhythm",
      signals: [
        { label: "Risco alto", tone: "warn" },
        { label: "Em atraso", tone: "bad" },
      ],
      customer: "Elétrica Farol Exemplo",
      seller: "Rafael",
      reason: "Comprava toda semana e está há um mês sem comprar.",
      message:
        "Rafael, a Elétrica Farol Exemplo comprava toda semana e está há um mês sem comprar. Consegue falar com eles?",
    },
    {
      id: "overdue",
      signals: [{ label: "Em atraso", tone: "bad" }],
      customer: "Instalações Ponte Exemplo",
      seller: "Patrícia",
      reason: "Tem o maior valor vencido há mais de 30 dias.",
      message:
        "Patrícia, a Instalações Ponte Exemplo tem o maior valor vencido há mais de 30 dias. Consegue falar com eles?",
    },
  ];
}

/** Churn risk stays illustrative until F27 supplies real model output. */
export function getSampleRiskCustomers() {
  return { high: 8, medium: 6 };
}
