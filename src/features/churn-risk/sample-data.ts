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
      name: "Comercial Sobral S.A.",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Rodrigo Albuquerque" },
    band: "high",
    reason: offRhythm(68, 8),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 23000000,
  },
  {
    customer: {
      id: "sample-customer-002",
      name: "Comercial Cabo Verde Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Rodrigo Albuquerque" },
    band: "high",
    reason: offRhythm(63, 26),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 19621535,
  },
  {
    customer: {
      id: "sample-customer-003",
      name: "Eletro Recife Distribuidora",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Marcos Viana" },
    band: "high",
    reason: offRhythm(54, 12),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 17187020,
  },
  {
    customer: {
      id: "sample-customer-004",
      name: "Casa dos Fios Nordeste",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Juliana Freitas" },
    band: "high",
    reason: offRhythm(47, 15),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 14890560,
  },
  {
    customer: {
      id: "sample-customer-005",
      name: "Materiais Boa Vista Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Patrícia Lins" },
    band: "high",
    reason: offRhythm(59, 21),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 13142075,
  },
  {
    customer: {
      id: "sample-customer-006",
      name: "Elétrica Potiguar Comércio",
      isActive: true,
    },
    seller: { id: "sample-seller-002", name: "Carla Menezes" },
    band: "high",
    reason: offRhythm(41, 14),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 11238840,
  },
  {
    customer: {
      id: "sample-customer-007",
      name: "Construtora Agreste Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Rodrigo Albuquerque" },
    band: "medium",
    reason: offRhythm(35, 18),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 9876090,
  },
  {
    customer: {
      id: "sample-customer-008",
      name: "Ferragens Litoral Sul",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Marcos Viana" },
    band: "high",
    reason: offRhythm(52, 20),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 8794505,
  },
  {
    customer: {
      id: "sample-customer-009",
      name: "Iluminação Cariri ME",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Juliana Freitas" },
    band: "medium",
    reason: offRhythm(33, 19),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 6431030,
  },
  {
    customer: {
      id: "sample-customer-010",
      name: "Depósito Mandacaru Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Patrícia Lins" },
    band: "high",
    reason: offRhythm(49, 16),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 5277418,
  },
  {
    customer: {
      id: "sample-customer-011",
      name: "Casa Elétrica Sertão",
      isActive: true,
    },
    seller: { id: "sample-seller-002", name: "Carla Menezes" },
    band: "medium",
    reason: offRhythm(28, 14),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 3862750,
  },
  {
    customer: {
      id: "sample-customer-012",
      name: "Fios & Cabos Paraíba",
      isActive: true,
    },
    seller: { id: "sample-seller-005", name: "Rodrigo Albuquerque" },
    band: "medium",
    reason: offRhythm(26, 12),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 3124055,
  },
  {
    customer: {
      id: "sample-customer-013",
      name: "Distribuidora Jangada Elétrica",
      isActive: true,
    },
    seller: { id: "sample-seller-003", name: "Marcos Viana" },
    band: "medium",
    reason: offRhythm(30, 15),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 2711500,
  },
  {
    customer: {
      id: "sample-customer-014",
      name: "Construções Alagoas Ltda",
      isActive: true,
    },
    seller: { id: "sample-seller-004", name: "Juliana Freitas" },
    band: "medium",
    reason: offRhythm(25, 10),
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 1393805,
  },
  {
    customer: {
      id: "sample-customer-015",
      name: "Eletro Mossoró Instalações",
      isActive: true,
    },
    seller: { id: "sample-seller-001", name: "Patrícia Lins" },
    band: "low",
    reason: "compra no ritmo de sempre",
    calculatedOn: SAMPLE_CALCULATED_ON,
    revenue12mCents: 4120000,
  },
];
