/** Fictional notices, used only when no API URL is configured. */
export const SAMPLE_NOTICES = {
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
      link: "/pedidos/sample-order-1",
    },
  ],
} as const;
