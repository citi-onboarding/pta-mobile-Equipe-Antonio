export type CustomerStatus = "Ativo" | "Inativo" | "Bloqueado";

export type OverdueTitle = {
  number: string;
  /** ISO date, yyyy-mm-dd. */
  due: string;
  amount: number;
};

export type SampleCustomer = {
  code: string;
  name: string;
  city: string;
  seller: string;
  cnpj: string;
  segment: string;
  status: CustomerStatus;
  /** Credit limit. */
  limit: number;
  /** Open amount that is not overdue yet. */
  open: number;
  /** Sum of the overdue titles. */
  overdue: number;
  overdueTitles: OverdueTitle[];
  purchases: number[];
};

/** Reference date of the illustrative situation (07/12/2026). */
export const referenceDate = "2026-12-07";

const round = (value: number) => Math.round(value * 100) / 100;

type Seed = Omit<SampleCustomer, "overdue" | "overdueTitles"> & {
  overdueTitles?: OverdueTitle[];
};

const seeds: Seed[] = [
  {
    code: "C0111",
    name: "Construtora Aracati Ltda",
    city: "Teresina/PI",
    seller: "Patrícia Lins",
    cnpj: "84.139.542/0001-22",
    segment: "Construção",
    status: "Ativo",
    limit: 292500,
    open: 99187.51,
    overdueTitles: [
      { number: "901556", due: "2026-09-19", amount: 4355.08 },
      { number: "901602", due: "2026-10-05", amount: 5472.13 },
    ],
    purchases: [76, 58, 83, 36, 20, 7],
  },
  {
    code: "C0023",
    name: "Construtora Salgueiro Ltda",
    city: "Salgueiro/PE",
    seller: "Juliana Freitas",
    cnpj: "83.172.453/0001-77",
    segment: "Construção",
    status: "Ativo",
    limit: 180000,
    open: 41250,
    purchases: [40, 52, 47, 61, 58, 66],
  },
  {
    code: "C0112",
    name: "Mossoró Elétrica Ltda",
    city: "Mossoró/RN",
    seller: "Otávio Ramos",
    cnpj: "12.480.331/0001-05",
    segment: "Materiais elétricos",
    status: "Ativo",
    limit: 120000,
    open: 36400.9,
    overdueTitles: [{ number: "902301", due: "2026-11-12", amount: 8120.45 }],
    purchases: [55, 48, 60, 42, 35, 30],
  },
  {
    code: "C0113",
    name: "Instalações Ponte Ltda",
    city: "João Pessoa/PB",
    seller: "Patrícia Lins",
    cnpj: "09.554.721/0001-48",
    segment: "Instalações",
    status: "Bloqueado",
    limit: 40000,
    open: 31800,
    overdueTitles: [
      { number: "902110", due: "2026-10-20", amount: 3200 },
      { number: "902145", due: "2026-11-02", amount: 5000 },
    ],
    purchases: [52, 43, 49, 20, 8, 0],
  },
  {
    code: "C0124",
    name: "Elétrica Farol Ltda",
    city: "Olinda/PE",
    seller: "Carla Menezes",
    cnpj: "21.907.664/0001-30",
    segment: "Materiais elétricos",
    status: "Ativo",
    limit: 95000,
    open: 9800,
    purchases: [23, 35, 42, 37, 48, 53],
  },
  {
    code: "C0131",
    name: "Atacadão Fortaleza Materiais Ltda",
    city: "Fortaleza/CE",
    seller: "Otávio Ramos",
    cnpj: "05.318.992/0001-61",
    segment: "Atacado",
    status: "Ativo",
    limit: 450000,
    open: 212340.77,
    overdueTitles: [{ number: "903001", due: "2026-11-10", amount: 18420.35 }],
    purchases: [70, 74, 69, 81, 77, 85],
  },
  {
    code: "C0137",
    name: "Maceió Cabos e Fios Ltda",
    city: "Maceió/AL",
    seller: "Juliana Freitas",
    cnpj: "33.620.145/0001-90",
    segment: "Materiais elétricos",
    status: "Ativo",
    limit: 75000,
    open: 18900,
    purchases: [30, 38, 35, 44, 41, 47],
  },
  {
    code: "C0142",
    name: "Construtora Sertão Forte Ltda",
    city: "Caruaru/PE",
    seller: "Carla Menezes",
    cnpj: "17.286.409/0001-84",
    segment: "Construção",
    status: "Inativo",
    limit: 60000,
    open: 0,
    purchases: [45, 22, 10, 0, 0, 0],
  },
  {
    code: "C0150",
    name: "Salvador Iluminação Ltda",
    city: "Salvador/BA",
    seller: "Patrícia Lins",
    cnpj: "28.745.016/0001-52",
    segment: "Iluminação",
    status: "Ativo",
    limit: 210000,
    open: 87650.2,
    overdueTitles: [
      { number: "904010", due: "2026-11-25", amount: 7310.4 },
      { number: "904033", due: "2026-10-30", amount: 1280 },
    ],
    purchases: [62, 57, 66, 54, 49, 58],
  },
  {
    code: "C0158",
    name: "Natal Instalações Elétricas Ltda",
    city: "Natal/RN",
    seller: "Otávio Ramos",
    cnpj: "41.093.870/0001-17",
    segment: "Instalações",
    status: "Ativo",
    limit: 55000,
    open: 22000,
    purchases: [28, 33, 31, 40, 37, 45],
  },
  {
    code: "C0163",
    name: "Campina Grande Distribuidora Ltda",
    city: "Campina Grande/PB",
    seller: "Juliana Freitas",
    cnpj: "07.512.388/0001-73",
    segment: "Atacado",
    status: "Bloqueado",
    limit: 130000,
    open: 98400,
    overdueTitles: [{ number: "905002", due: "2026-09-30", amount: 21500 }],
    purchases: [68, 55, 41, 28, 15, 9],
  },
  {
    code: "C0171",
    name: "Construtora Litoral Norte Ltda",
    city: "Parnaíba/PI",
    seller: "Carla Menezes",
    cnpj: "36.401.259/0001-08",
    segment: "Construção",
    status: "Ativo",
    limit: 160000,
    open: 54300.15,
    purchases: [50, 46, 58, 52, 63, 60],
  },
  {
    code: "C0176",
    name: "Aracaju Elétrica e Hidráulica Ltda",
    city: "Aracaju/SE",
    seller: "Patrícia Lins",
    cnpj: "19.864.730/0001-26",
    segment: "Materiais elétricos",
    status: "Ativo",
    limit: 88000,
    open: 30120,
    overdueTitles: [{ number: "906120", due: "2026-12-01", amount: 2450.6 }],
    purchases: [44, 39, 51, 47, 43, 38],
  },
  {
    code: "C0182",
    name: "Sobral Engenharia Ltda",
    city: "Sobral/CE",
    seller: "Otávio Ramos",
    cnpj: "52.138.607/0001-94",
    segment: "Construção",
    status: "Inativo",
    limit: 70000,
    open: 0,
    purchases: [30, 18, 6, 0, 0, 0],
  },
  {
    code: "C0190",
    name: "Petrolina Solar Ltda",
    city: "Petrolina/PE",
    seller: "Juliana Freitas",
    cnpj: "44.270.915/0001-39",
    segment: "Energia solar",
    status: "Ativo",
    limit: 240000,
    open: 120500,
    purchases: [35, 49, 56, 64, 72, 80],
  },
  {
    code: "C0197",
    name: "Feira de Santana Elétrica Ltda",
    city: "Feira de Santana/BA",
    seller: "Carla Menezes",
    cnpj: "26.917.304/0001-65",
    segment: "Materiais elétricos",
    status: "Ativo",
    limit: 110000,
    open: 47800.3,
    overdueTitles: [{ number: "907044", due: "2026-11-18", amount: 6200 }],
    purchases: [57, 61, 49, 52, 46, 40],
  },
];

export const customers: SampleCustomer[] = seeds.map((seed) => {
  const overdueTitles = seed.overdueTitles ?? [];
  return {
    ...seed,
    overdueTitles,
    overdue: round(overdueTitles.reduce((sum, { amount }) => sum + amount, 0)),
  };
});

const riskNames = [
  ["Construtora Exemplo", "Patrícia Lins"],
  ["Revenda Exemplo", "Juliana Freitas"],
  ["Instaladora Exemplo", "Carla Menezes"],
  ["Indústria Exemplo", "Rodrigo Alves"],
  ["Construtora Exemplo Norte", "Marcos Pinheiro"],
] as const;
export const riskExamples: SampleCustomer[] = riskNames.map(
  ([name, seller], index) => ({
    ...customers[0],
    code: "sample-customer-00" + (index + 1),
    cnpj: "—",
    name,
    seller,
  }),
);

/** Credit still free: the limit minus what is open and what is overdue. */
export const availableCredit = (customer: SampleCustomer) =>
  round(customer.limit - customer.open - customer.overdue);

const MS_PER_DAY = 86_400_000;
export const daysLate = (due: string) =>
  Math.round((Date.parse(referenceDate) - Date.parse(due)) / MS_PER_DAY);

export const formatDate = (iso: string) => iso.split("-").reverse().join("/");

export const money = (amount: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    amount,
  );
