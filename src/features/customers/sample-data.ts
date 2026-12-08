export const customers = [
  {
    code: "C0111",
    name: "Construtora Horizonte Exemplo",
    city: "Recife/PE",
    seller: "Patrícia",
    cnpj: "00.000.000/0001-00",
    segment: "Construção",
    status: "Ativo",
    limit: 60000,
    open: 24000,
    overdue: 6400,
    purchases: [76, 58, 83, 36, 20, 7],
  },
  {
    code: "C0112",
    name: "Elétrica Farol Exemplo",
    city: "Olinda/PE",
    seller: "Rafael",
    cnpj: "00.000.000/0002-00",
    segment: "Materiais elétricos",
    status: "Ativo",
    limit: 35000,
    open: 9800,
    overdue: 0,
    purchases: [23, 35, 42, 37, 48, 53],
  },
  {
    code: "C0113",
    name: "Instalações Ponte Exemplo",
    city: "João Pessoa/PB",
    seller: "Patrícia",
    cnpj: "00.000.000/0003-00",
    segment: "Instalações",
    status: "Bloqueado",
    limit: 20000,
    open: 22000,
    overdue: 3200,
    purchases: [52, 43, 49, 20, 8, 0],
  },
] as const;

export type SampleCustomer = Omit<
  (typeof customers)[number],
  "code" | "name" | "seller" | "cnpj"
> & { code: string; name: string; seller: string; cnpj: string };
const riskNames = [
  ["Construtora Exemplo", "Patrícia"],
  ["Revenda Exemplo", "Juliana"],
  ["Instaladora Exemplo", "Carla"],
  ["Indústria Exemplo", "Rodrigo"],
  ["Construtora Exemplo Norte", "Marcos"],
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
export const money = (amount: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    amount,
  );
