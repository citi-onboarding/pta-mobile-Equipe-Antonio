import { SAMPLE_CHURN_RISK_RECORDS } from "../sample-data";
import { messageToSeller, whatsAppLink } from "../message-to-seller";
import type { ListedRecord } from "../types";

const records = SAMPLE_CHURN_RISK_RECORDS.filter(
  (r) => r.seller.name === "Caetano Rocha" && r.band !== "low",
) as ListedRecord[];

describe("messageToSeller", () => {
  it("lists each customer with its reason and signs with the manager", () => {
    const text = messageToSeller({
      seller: "Caetano Rocha",
      records,
      managerName: "Fernanda Lima",
    });
    const lines = text.split("\n");
    expect(lines[0]).toBe(
      "Caetano, estes clientes estão fora do ritmo de compra:",
    );
    expect(lines[1]).toBe(
      "• Comercial Exemplo Alfa S.A. (há 68 dias sem comprar; costumava a cada 8)",
    );
    expect(lines).toHaveLength(records.length + 2);
    expect(lines.at(-1)).toBe(
      "Consegue falar com eles esta semana e me contar como foi? Fernanda",
    );
  });

  it("signs as Gerência without a manager name and speaks of one customer", () => {
    const text = messageToSeller({
      seller: "Caetano Rocha",
      records: records.slice(0, 1),
    });
    expect(text).toMatch(/^Caetano, este cliente está fora/);
    expect(text).toMatch(
      /com ele esta semana e me contar como foi\? Gerência$/,
    );
  });

  it("builds a WhatsApp link with no number and an encoded text", () => {
    expect(whatsAppLink("Oi, é\nvocê")).toBe(
      "https://wa.me/?text=Oi%2C%20%C3%A9%0Avoc%C3%AA",
    );
  });
});
