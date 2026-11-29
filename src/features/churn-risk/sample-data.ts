import type { ChurnRiskRecord } from "./types";

/** The day the sample risk was "calculated": one date for the whole sample. */
const SAMPLE_CALCULATED_ON = "2026-11-23";

/**
 * Fixed, clearly fictional records shown until the churn model serves the
 * real ones in sprint 3, in the shape RN-20 gives the model's output. Every
 * customer name carries "Exemplo"; sellers appear by first name, as in the
 * app prototype. Listed, they make 3 high and 2 medium, the counts the home
 * screen shows; the last record is at low risk and stays out of the list.
 */
export const SAMPLE_CHURN_RISK_RECORDS: ChurnRiskRecord[] = [
  {
    customer: {
      id: "sample-customer-001",
      name: "Construtora Exemplo",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Patrícia" },
    band: "high",
    reason: "comprou 60% menos nos últimos 3 meses",
    calculatedOn: SAMPLE_CALCULATED_ON,
  },
  {
    customer: {
      id: "sample-customer-002",
      name: "Revenda Exemplo",
      isActive: true,
    },
    seller: { id: "sample-seller-002", name: "Juliana" },
    band: "high",
    reason: "está há 81 dias sem comprar; antes comprava todo mês",
    calculatedOn: SAMPLE_CALCULATED_ON,
  },
  {
    customer: {
      id: "sample-customer-003",
      name: "Instaladora Exemplo",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Carla" },
    band: "medium",
    reason: "está há 48 dias sem comprar; costumava comprar a cada 20 dias",
    calculatedOn: SAMPLE_CALCULATED_ON,
  },
  {
    customer: {
      id: "sample-customer-004",
      name: "Indústria Exemplo",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Rodrigo" },
    band: "high",
    reason: "parou de comprar cabos, que eram a maior parte das compras",
    calculatedOn: SAMPLE_CALCULATED_ON,
  },
  {
    customer: {
      id: "sample-customer-005",
      name: "Construtora Exemplo Norte",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Marcos" },
    band: "medium",
    reason:
      "os pedidos ficaram menores: o valor médio caiu pela metade desde julho",
    calculatedOn: SAMPLE_CALCULATED_ON,
  },
  {
    customer: {
      id: "sample-customer-006",
      name: "Revenda Exemplo Sul",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Patrícia" },
    band: "low",
    reason: "compra no ritmo de sempre",
    calculatedOn: SAMPLE_CALCULATED_ON,
  },
];
