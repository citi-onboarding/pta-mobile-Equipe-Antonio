import type { ChurnRiskRecord } from "./types";

/** The day the sample risk was "calculated": one date for the whole sample. */
const SAMPLE_CALCULATED_ON = "2026-12-07";

/** The reason a sample customer is off its rhythm, in the manager's words. */
const offRhythm = (days: number, usual: number) =>
  `há ${days} dias sem comprar; costumava a cada ${usual}`;

/**
 * Fixed, clearly fictional records shown until the churn model serves the
 * real ones in sprint 3, in the shape RN-20 gives the model's output. Company
 * names are made up; sellers appear by full name, as in the app prototype.
 * Listed, they make 8 high and 6 medium, billing R$ 1.405.511,83 in 12
 * months; the last record is at low risk and stays out of the list.
 */
export const SAMPLE_CHURN_RISK_RECORDS: ChurnRiskRecord[] = [
  {
    customer: {
      id: "sample-customer-001",
      name: "Comercial Exemplo Alfa S.A.",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Caetano Rocha" },
    band: "high",
    reason: offRhythm(68, 8),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 23000000,
  },
  {
    customer: {
      id: "sample-customer-002",
      name: "Distribuidora Exemplo Beta Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Caetano Rocha" },
    band: "high",
    reason: offRhythm(63, 26),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 19621535,
  },
  {
    customer: {
      id: "sample-customer-003",
      name: "Eletro Exemplo Gama",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Vicente Lago" },
    band: "high",
    reason: offRhythm(54, 12),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 17187020,
  },
  {
    customer: {
      id: "sample-customer-004",
      name: "Casa dos Fios Exemplo Delta",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Bianca Moura" },
    band: "high",
    reason: offRhythm(47, 15),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 14890560,
  },
  {
    customer: {
      id: "sample-customer-005",
      name: "Materiais Exemplo Épsilon Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Helena Duarte" },
    band: "high",
    reason: offRhythm(59, 21),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 13142075,
  },
  {
    customer: {
      id: "sample-customer-006",
      name: "Elétrica Exemplo Zeta",
      isActive: true,
    },
    seller: { id: "sample-seller-002", name: "Teresa Campos" },
    band: "high",
    reason: offRhythm(41, 14),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 11238840,
  },
  {
    customer: {
      id: "sample-customer-007",
      name: "Construtora Exemplo Eta Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Caetano Rocha" },
    band: "medium",
    reason: offRhythm(35, 18),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 9876090,
  },
  {
    customer: {
      id: "sample-customer-008",
      name: "Ferragens Exemplo Teta",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Vicente Lago" },
    band: "high",
    reason: offRhythm(52, 20),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 8794505,
  },
  {
    customer: {
      id: "sample-customer-009",
      name: "Iluminação Exemplo Iota ME",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Bianca Moura" },
    band: "medium",
    reason: offRhythm(33, 19),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 6431030,
  },
  {
    customer: {
      id: "sample-customer-010",
      name: "Depósito Exemplo Capa Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Helena Duarte" },
    band: "high",
    reason: offRhythm(49, 16),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 5277418,
  },
  {
    customer: {
      id: "sample-customer-011",
      name: "Casa Elétrica Exemplo Lambda",
      isActive: true,
    },
    seller: { id: "sample-seller-002", name: "Teresa Campos" },
    band: "medium",
    reason: offRhythm(28, 14),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 3862750,
  },
  {
    customer: {
      id: "sample-customer-012",
      name: "Fios e Cabos Exemplo Mi",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Caetano Rocha" },
    band: "medium",
    reason: offRhythm(26, 12),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 3124055,
  },
  {
    customer: {
      id: "sample-customer-013",
      name: "Distribuidora Exemplo Ni",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Vicente Lago" },
    band: "medium",
    reason: offRhythm(30, 15),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 2711500,
  },
  {
    customer: {
      id: "sample-customer-014",
      name: "Construções Exemplo Csi Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Bianca Moura" },
    band: "medium",
    reason: offRhythm(25, 10),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 1393805,
  },
  {
    customer: {
      id: "sample-customer-015",
      name: "Eletro Exemplo Ômicron",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Helena Duarte" },
    band: "low",
    reason: "compra no ritmo de sempre",
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 4120000,
  },
];
