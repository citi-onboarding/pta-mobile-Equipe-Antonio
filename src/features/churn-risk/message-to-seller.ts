import type { ListedRecord } from "./types";

/** The first word of a full name, or the name itself when it has one word. */
export const firstNameOf = (fullName: string) =>
  fullName.trim().split(/\s+/)[0] ?? fullName;

/**
 * The ready-to-send message from the manager to one seller, listing the
 * seller's customers and why each is off its buying rhythm. Pure: the manager
 * reviews and edits it before sending it themselves.
 */
export function messageToSeller({
  seller,
  records,
  managerName,
}: {
  seller: string;
  records: ListedRecord[];
  managerName?: string | undefined;
}): string {
  const single = records.length === 1;
  const sign = managerName?.trim() ? firstNameOf(managerName) : "Gerência";
  const intro = single
    ? `${firstNameOf(seller)}, este cliente está fora do ritmo de compra:`
    : `${firstNameOf(seller)}, estes clientes estão fora do ritmo de compra:`;
  const lines = records.map(
    (record) => `• ${record.customer.name} (${record.reason})`,
  );
  const ask = single
    ? "Consegue falar com ele esta semana e me contar como foi?"
    : "Consegue falar com eles esta semana e me contar como foi?";
  return [intro, ...lines, `${ask} ${sign}`].join("\n");
}

/** The WhatsApp link that opens the message with no contact chosen. */
export const whatsAppLink = (message: string) =>
  `https://wa.me/?text=${encodeURIComponent(message)}`;
