export type ContractSituation =
  "expired" | "noticeOverdue" | "noticeSoon" | "onTrack";

export type Contract = {
  id: string;
  name: string;
  /** Contract end date, ISO yyyy-mm-dd. */
  ends: string;
  /** Notice deadline, ISO yyyy-mm-dd. */
  notice: string;
  /** Whether the contract is an active addendum. */
  active: boolean;
};

/** Reference "today" of the illustrative data. */
export const referenceDate = "2026-12-07";
export const noticeWindowDays = 30;

const dayMs = 86_400_000;
const toDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / dayMs;

/** Formats an ISO date (yyyy-mm-dd) as dd/mm/yyyy. */
export const formatDate = (iso: string) => iso.split("-").reverse().join("/");

/**
 * The situation of an example contract, for the demonstration only. It is not
 * the business rule: the real situation comes ready in `situation` from the
 * portal's `GET /contracts` (RN-11 on the back, with five situations, the
 * Recife calendar day and a notice period per contract). A screen that reads
 * the API shows that field and never recomputes it here.
 */
export function situationOf(
  contract: Pick<Contract, "ends" | "notice">,
  today: string = referenceDate,
): ContractSituation {
  const now = toDay(today);
  if (toDay(contract.ends) < now) return "expired";
  if (toDay(contract.notice) < now) return "noticeOverdue";
  if (toDay(contract.notice) - now <= noticeWindowDays) return "noticeSoon";
  return "onTrack";
}

export function countBySituation(
  list: readonly Contract[],
  today: string = referenceDate,
): Record<ContractSituation, number> {
  const counts = { expired: 0, noticeOverdue: 0, noticeSoon: 0, onTrack: 0 };
  for (const contract of list) counts[situationOf(contract, today)] += 1;
  return counts;
}

export const sortByNotice = (list: readonly Contract[]) =>
  [...list].sort((a, b) => a.notice.localeCompare(b.notice));

export const contracts: readonly Contract[] = [
  {
    id: "CF-2023-018",
    name: "Instalações Exemplo Dezoito ME",
    ends: "2026-10-31",
    notice: "2026-10-01",
    active: false,
  },
  {
    id: "CF-2024-044",
    name: "Construtora Exemplo Dezesseis Ltda",
    ends: "2026-12-09",
    notice: "2026-11-09",
    active: false,
  },
  {
    id: "CF-2025-006",
    name: "Construtora Exemplo Pi Ltda",
    ends: "2027-01-17",
    notice: "2026-12-18",
    active: true,
  },
  {
    id: "CF-2025-011",
    name: "Revenda Exemplo Dezenove Ltda",
    ends: "2027-01-28",
    notice: "2026-12-29",
    active: false,
  },
  {
    id: "CF-2025-019",
    name: "Comercial Exemplo Alfa S.A.",
    ends: "2027-04-16",
    notice: "2027-02-15",
    active: true,
  },
  {
    id: "CF-2025-027",
    name: "Elétrica Exemplo Catorze ME",
    ends: "2027-05-31",
    notice: "2027-04-01",
    active: false,
  },
  {
    id: "CF-2025-031",
    name: "Construtora Exemplo Quinze EIRELI",
    ends: "2027-06-30",
    notice: "2027-04-30",
    active: false,
  },
];
