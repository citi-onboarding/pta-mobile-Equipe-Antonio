import { SAMPLE_CHURN_RISK_RECORDS } from "@/features/churn-risk/sample-data";
import { contracts } from "@/features/contracts/contract-status";
import { customers, riskExamples } from "@/features/customers/sample-data";
import { triages } from "@/features/document-triage/sample-data";
import { getSampleAgenda } from "@/features/manager-home/sample-data";
import { orders } from "@/features/orders/orders-data";

/**
 * The example data ships in the public bundle, so every name in it must be
 * invented. An allowlist, not a denylist: a list of real names would put the
 * real data in the repository. A new example name has to be invented and added
 * here on purpose.
 */
const INVENTED_COMPANIES = new Set([
  "Atacado Exemplo Fi Ltda",
  "Cabos e Fios Exemplo Qui Ltda",
  "Casa Elétrica Exemplo Lambda",
  "Casa dos Fios Exemplo Delta",
  "Comercial Exemplo Alfa S.A.",
  "Comercial Exemplo Nove",
  "Comercial Exemplo Oito",
  "Comercial Exemplo Onze",
  "Comercial Exemplo Vinte e Três",
  "Construtora Exemplo Dezesseis Ltda",
  "Construtora Exemplo Eta Ltda",
  "Construtora Exemplo Pi Ltda",
  "Construtora Exemplo Psi Ltda",
  "Construtora Exemplo Quinze EIRELI",
  "Construtora Exemplo Rô Ltda",
  "Construtora Exemplo Três Ltda",
  "Construtora Exemplo Vinte e Dois",
  "Construções Exemplo Csi Ltda",
  "Construções Exemplo Dez",
  "Construções Exemplo Treze Ltda",
  "Depósito Exemplo Capa Ltda",
  "Distribuidora Exemplo Beta Ltda",
  "Distribuidora Exemplo Dois Ltda",
  "Distribuidora Exemplo Ni",
  "Eletro Exemplo Doze",
  "Eletro Exemplo Gama",
  "Eletro Exemplo Ômicron",
  "Elétrica Exemplo Catorze ME",
  "Elétrica Exemplo Dezessete Ltda",
  "Elétrica Exemplo Sete Ltda",
  "Elétrica Exemplo Sigma Ltda",
  "Elétrica Exemplo Vinte e Quatro",
  "Elétrica Exemplo Zeta",
  "Elétrica Exemplo Ípsilon Ltda",
  "Engenharia Exemplo Cinco Ltda",
  "Ferragens Exemplo Teta",
  "Fios e Cabos Exemplo Mi",
  "Hidráulica Exemplo Quatro Ltda",
  "Iluminação Exemplo Iota ME",
  "Iluminação Exemplo Ômega Ltda",
  "Indústria Exemplo Vinte",
  "Instaladora Exemplo Vinte e Um",
  "Instalações Exemplo Dezoito ME",
  "Instalações Exemplo Tau Ltda",
  "Instalações Exemplo Um Ltda",
  "Materiais Exemplo Épsilon Ltda",
  "Revenda Exemplo Dezenove Ltda",
  "Solar Exemplo Seis Ltda",
]);

const INVENTED_SELLERS = new Set([
  "Bianca Moura",
  "Caetano Rocha",
  "Davi Coelho",
  "Gustavo Leme",
  "Helena Duarte",
  "Henrique Paiva",
  "Irene Matos",
  "Mirela Antunes",
  "Renato Faria",
  "Teresa Campos",
  "Vicente Lago",
]);

const INVENTED_FIRST_NAMES = new Set(
  [...INVENTED_SELLERS].map((name) => name.split(" ")[0]),
);

/** Drops the code a triage adds after the name: "Nome (EX-C-9100)". */
const withoutCode = (name: string) => name.replace(/ \([^)]*\)$/, "");

const companyNames = [
  ...SAMPLE_CHURN_RISK_RECORDS.map((record) => record.customer.name),
  ...customers.map((customer) => customer.name),
  ...riskExamples.map((customer) => customer.name),
  ...orders.map((order) => order.customer),
  ...contracts.map((contract) => contract.name),
  ...triages.flatMap((triage) => (triage.client ? [triage.client] : [])),
  ...getSampleAgenda().map((subject) => subject.customer),
].map(withoutCode);

const sellerNames = [
  ...SAMPLE_CHURN_RISK_RECORDS.map((record) => record.seller.name),
  ...customers.map((customer) => customer.seller),
  ...riskExamples.map((customer) => customer.seller),
  ...orders.map((order) => order.sellerName),
  ...orders.flatMap((order) => order.history.map((entry) => entry.actor)),
];

const customerCodes = [
  ...customers.map((customer) => customer.code),
  ...riskExamples.map((customer) => customer.code),
  ...orders.map((order) => order.customerCode),
];

describe("example data shipped in the app", () => {
  it("names only invented companies", () => {
    expect(companyNames.length).toBeGreaterThan(0);
    expect(
      companyNames.filter((name) => !INVENTED_COMPANIES.has(name)),
    ).toEqual([]);
  });

  it("names only invented sellers", () => {
    expect(sellerNames.length).toBeGreaterThan(0);
    expect(sellerNames.filter((name) => !INVENTED_SELLERS.has(name))).toEqual(
      [],
    );
  });

  it("addresses the agenda only to invented first names", () => {
    const firstNames = getSampleAgenda().map((subject) => subject.seller);
    expect(firstNames.length).toBeGreaterThan(0);
    expect(
      firstNames.filter((name) => !name || !INVENTED_FIRST_NAMES.has(name)),
    ).toEqual([]);
  });

  it("uses customer codes outside the real register's range", () => {
    expect(customerCodes.filter((code) => /^C0\d{3}$/.test(code))).toEqual([]);
    expect(
      customerCodes.filter(
        (code) => !/^(EX-\d{3}|sample-customer-\d{3})$/.test(code),
      ),
    ).toEqual([]);
  });
});
