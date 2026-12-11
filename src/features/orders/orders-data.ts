/** Illustrative order data: values in cents, totals derived from the items. */

export const GLOW_LEVEL_1_CENTS = 600_000;
export const GLOW_LEVEL_2_CENTS = 2_000_000;

export type GlowLevel = 0 | 1 | 2;

/** 0 up to R$ 6.000,00, 1 above it, 2 above R$ 20.000,00. */
export function glowLevel(cents: number): GlowLevel {
  if (cents > GLOW_LEVEL_2_CENTS) return 2;
  if (cents > GLOW_LEVEL_1_CENTS) return 1;
  return 0;
}

/** Formats cents as "R$ 3.331,80" without depending on Intl. */
export function formatBRL(cents: number): string {
  const whole = Math.floor(cents / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${whole},${String(cents % 100).padStart(2, "0")}`;
}

const catalog = {
  cabo: {
    code: "P-1020",
    name: "Cabo flexível 2,5 mm² - rolo 100 m",
    unit: "RL",
    price: 21_890,
  },
  tomada: {
    code: "P-5008",
    name: "Tomada 10 A com placa",
    unit: "UN",
    price: 1_175,
  },
  disjuntor: {
    code: "P-3140",
    name: "Disjuntor bipolar 40 A",
    unit: "UN",
    price: 3_840,
  },
  lampada: {
    code: "P-7712",
    name: "Lâmpada LED 9 W bulbo",
    unit: "UN",
    price: 690,
  },
  eletroduto: {
    code: "P-2210",
    name: "Eletroduto corrugado 25 mm - rolo 50 m",
    unit: "RL",
    price: 7_400,
  },
  quadro: {
    code: "P-4401",
    name: "Quadro de distribuição 12 disjuntores",
    unit: "UN",
    price: 12_990,
  },
} as const;

type Product = keyof typeof catalog;

const sellers = {
  V001: "Henrique Paiva",
  V002: "Teresa Campos",
  V003: "Davi Coelho",
  V004: "Gustavo Leme",
  V005: "Renato Faria",
} as const;

export type OrderItem = {
  code: string;
  name: string;
  unit: string;
  quantity: number;
  unitCents: number;
  subtotalCents: number;
};

export type HistoryEntry = { status: string; actor: string; when: string };

export type Order = {
  id: string;
  customer: string;
  customerCode: string;
  seller: string;
  sellerName: string;
  status: string;
  erp: string;
  time: string;
  items: OrderItem[];
  totalCents: number;
  limitCents: number;
  history: HistoryEntry[];
};

function line(product: Product, quantity: number): OrderItem {
  const item = catalog[product];
  return {
    code: item.code,
    name: item.name,
    unit: item.unit,
    quantity,
    unitCents: item.price,
    subtotalCents: item.price * quantity,
  };
}

function order(
  base: Omit<
    Order,
    "sellerName" | "totalCents" | "history" | "items" | "limitCents"
  > & {
    lines: [Product, number][];
    limitCents: number;
    when: string;
    earlier?: string;
  },
): Order {
  const { lines, when, earlier, ...rest } = base;
  const items = lines.map(([product, quantity]) => line(product, quantity));
  const sellerName = sellers[rest.seller as keyof typeof sellers];
  const history: HistoryEntry[] = [
    ...(earlier
      ? [{ status: "Rascunho", actor: sellerName, when: earlier }]
      : []),
    { status: rest.status, actor: sellerName, when },
  ];
  return {
    ...rest,
    sellerName,
    items,
    totalCents: items.reduce((sum, item) => sum + item.subtotalCents, 0),
    history,
  };
}

export const orders: Order[] = [
  order({
    id: "PED-0142",
    customer: "Construções Exemplo Treze Ltda",
    customerCode: "EX-123",
    seller: "V002",
    status: "Rascunho",
    erp: "—",
    time: "07/12/2026 às 08h12",
    lines: [
      ["cabo", 12],
      ["tomada", 60],
    ],
    limitCents: 1_273_180,
    when: "07/12 às 08h12",
  }),
  order({
    id: "PED-0141",
    customer: "Construtora Exemplo Rô Ltda",
    customerCode: "EX-087",
    seller: "V004",
    status: "Aguardando financeiro",
    erp: "—",
    time: "07/12/2026 às 08h05",
    lines: [["quadro", 160]],
    limitCents: 2_500_000,
    when: "07/12 às 08h05",
    earlier: "07/12 às 08h01",
  }),
  order({
    id: "PED-0140",
    customer: "Elétrica Exemplo Catorze ME",
    customerCode: "EX-204",
    seller: "V003",
    status: "Enviando",
    erp: "—",
    time: "07/12/2026 às 07h52",
    lines: [
      ["eletroduto", 20],
      ["disjuntor", 20],
      ["lampada", 10],
    ],
    limitCents: 480_000,
    when: "07/12 às 07h52",
    earlier: "07/12 às 07h49",
  }),
  order({
    id: "PED-0139",
    customer: "Construtora Exemplo Quinze EIRELI",
    customerCode: "EX-311",
    seller: "V005",
    status: "Enviado ao ERP",
    erp: "45011",
    time: "04/12/2026 às 17h10",
    lines: [
      ["cabo", 40],
      ["disjuntor", 100],
    ],
    limitCents: 1_800_000,
    when: "04/12 às 17h10",
    earlier: "04/12 às 17h02",
  }),
  order({
    id: "PED-0138",
    customer: "Construtora Exemplo Dezesseis Ltda",
    customerCode: "EX-058",
    seller: "V001",
    status: "Erro de envio",
    erp: "—",
    time: "04/12/2026 às 14h25",
    lines: [
      ["tomada", 100],
      ["lampada", 50],
    ],
    limitCents: 320_000,
    when: "04/12 às 14h25",
    earlier: "04/12 às 14h20",
  }),
  order({
    id: "PED-0137",
    customer: "Elétrica Exemplo Dezessete Ltda",
    customerCode: "EX-166",
    seller: "V002",
    status: "Bloqueado por crédito",
    erp: "—",
    time: "03/12/2026 às 10h05",
    lines: [
      ["cabo", 30],
      ["quadro", 10],
    ],
    limitCents: 500_000,
    when: "03/12 às 10h05",
    earlier: "03/12 às 10h00",
  }),
  order({
    id: "PED-0136",
    customer: "Construtora Exemplo Quinze EIRELI",
    customerCode: "EX-311",
    seller: "V005",
    status: "Aprovado",
    erp: "44987",
    time: "03/12/2026 às 09h30",
    lines: [
      ["disjuntor", 100],
      ["eletroduto", 10],
    ],
    limitCents: 1_800_000,
    when: "03/12 às 09h30",
    earlier: "03/12 às 09h12",
  }),
  order({
    id: "PED-0135",
    customer: "Construtora Exemplo Dezesseis Ltda",
    customerCode: "EX-058",
    seller: "V001",
    status: "Recusado",
    erp: "—",
    time: "02/12/2026 às 15h30",
    lines: [["quadro", 50]],
    limitCents: 320_000,
    when: "02/12 às 15h30",
    earlier: "02/12 às 15h22",
  }),
  order({
    id: "PED-0134",
    customer: "Elétrica Exemplo Dezessete Ltda",
    customerCode: "EX-166",
    seller: "V002",
    status: "Aprovado",
    erp: "44961",
    time: "02/12/2026 às 11h40",
    lines: [
      ["lampada", 200],
      ["tomada", 40],
    ],
    limitCents: 500_000,
    when: "02/12 às 11h40",
    earlier: "02/12 às 11h31",
  }),
  order({
    id: "PED-0133",
    customer: "Construtora Exemplo Rô Ltda",
    customerCode: "EX-087",
    seller: "V004",
    status: "Enviado ao ERP",
    erp: "44950",
    time: "01/12/2026 às 16h18",
    lines: [
      ["quadro", 90],
      ["cabo", 20],
    ],
    limitCents: 2_500_000,
    when: "01/12 às 16h18",
    earlier: "01/12 às 16h09",
  }),
  order({
    id: "PED-0132",
    customer: "Elétrica Exemplo Catorze ME",
    customerCode: "EX-204",
    seller: "V003",
    status: "Erro de envio",
    erp: "—",
    time: "01/12/2026 às 09h02",
    lines: [
      ["disjuntor", 60],
      ["eletroduto", 15],
    ],
    limitCents: 480_000,
    when: "01/12 às 09h02",
    earlier: "01/12 às 08h55",
  }),
  order({
    id: "PED-0131",
    customer: "Construções Exemplo Treze Ltda",
    customerCode: "EX-123",
    seller: "V001",
    status: "Rascunho",
    erp: "—",
    time: "30/11/2026 às 14h47",
    lines: [["tomada", 25]],
    limitCents: 1_273_180,
    when: "30/11 às 14h47",
  }),
];
