import { formatCalendarDate, formatCurrency } from "@/shared/utils";

import type { ManagerBreakdowns, ManagerContract } from "./types";

/**
 * The weekly agenda as the web portal builds it for the manager
 * (pta-web `src/app/dashboard/agenda.ts`): the same subjects, the same order
 * and the same five. The finance queue stays out: only finance reads it.
 */

/** The weekly subjects shown at most (`Pautas da semana`). */
export const AGENDA_LIMIT = 5;

export type AgendaContract = ManagerContract;
export type AgendaOverdueCustomer = ManagerBreakdowns["overdueDetails"][number];

export type ContractSignal = {
  kind: "contract";
  situation: "notice_overdue" | "notify_by";
  number: string;
  noticeDeadline: string;
  endsOn: string;
};

export type OverdueSignal = {
  kind: "overdue";
  overdueCents: number;
  maxDaysOverdue: number;
  receivableCount: number;
};

export type AgendaSignal = ContractSignal | OverdueSignal;

/** One customer that needs the manager this week, with every signal about it. */
export type AgendaMatter = {
  customerCode: string;
  companyName: string;
  /** As the API copies it from the ERP; absent when no list names it. */
  seller?: string;
  signals: AgendaSignal[];
};

type Draft = {
  customerCode: string;
  companyName: string;
  seller?: string;
  contract?: ContractSignal;
  overdue?: OverdueSignal;
};

/** A passed deadline before a near one, then the earlier deadline. */
function moreUrgentContract(a: ContractSignal, b: ContractSignal) {
  if (a.situation !== b.situation)
    return a.situation === "notice_overdue" ? a : b;
  return b.noticeDeadline < a.noticeDeadline ? b : a;
}

function signalsOf(draft: Draft): AgendaSignal[] {
  return [draft.contract, draft.overdue].filter(
    (signal): signal is AgendaSignal => signal !== undefined,
  );
}

/** 0 passed deadline, 1 two signals, 2 near deadline, 3 overdue. */
function group(draft: Draft): number {
  if (draft.contract?.situation === "notice_overdue") return 0;
  if (signalsOf(draft).length >= 2) return 1;
  if (draft.contract) return 2;
  return 3;
}

function compareDrafts(a: Draft, b: Draft): number {
  return (
    group(a) - group(b) ||
    (b.overdue?.maxDaysOverdue ?? -1) - (a.overdue?.maxDaysOverdue ?? -1) ||
    (a.contract?.noticeDeadline ?? "9999-12-31").localeCompare(
      b.contract?.noticeDeadline ?? "9999-12-31",
    ) ||
    a.companyName.localeCompare(b.companyName, "pt-BR") ||
    a.customerCode.localeCompare(b.customerCode)
  );
}

/**
 * Every weekly subject: contracts whose notice deadline passed or is near and
 * overdue customers, one per customer code, ordered by urgency. The count of
 * subjects is this list's length; the overview shows its first five.
 */
export function rankAgenda(sources: {
  contracts?: readonly AgendaContract[];
  overdue?: readonly AgendaOverdueCustomer[];
}): AgendaMatter[] {
  const drafts = new Map<string, Draft>();
  const draftOf = (code: string, companyName: string) => {
    let draft = drafts.get(code);
    if (!draft) {
      draft = { customerCode: code, companyName };
      drafts.set(code, draft);
    }
    return draft;
  };

  for (const contract of sources.contracts ?? []) {
    if (
      contract.situation !== "notice_overdue" &&
      contract.situation !== "notify_by"
    )
      continue;
    const draft = draftOf(
      contract.customer.code,
      contract.customer.companyName,
    );
    const signal: ContractSignal = {
      kind: "contract",
      situation: contract.situation,
      number: contract.number,
      noticeDeadline: contract.noticeDeadline,
      endsOn: contract.endsOn,
    };
    draft.contract = draft.contract
      ? moreUrgentContract(draft.contract, signal)
      : signal;
  }

  for (const customer of sources.overdue ?? []) {
    const draft = draftOf(customer.customerCode, customer.companyName);
    draft.companyName = customer.companyName;
    draft.seller = customer.seller;
    draft.overdue = {
      kind: "overdue",
      overdueCents: customer.overdueCents,
      maxDaysOverdue: customer.maxDaysOverdue,
      receivableCount: customer.receivables.length,
    };
  }

  return [...drafts.values()].sort(compareDrafts).map((draft) => ({
    customerCode: draft.customerCode,
    companyName: draft.companyName,
    ...(draft.seller ? { seller: draft.seller } : {}),
    signals: signalsOf(draft),
  }));
}

function days(count: number) {
  return count === 1 ? "1 dia" : `${count} dias`;
}

/** The chip of one signal, in words. */
export function signalChip(signal: AgendaSignal): {
  label: string;
  tone: "warn" | "bad";
} {
  if (signal.kind === "overdue") return { label: "Em atraso", tone: "bad" };
  return signal.situation === "notice_overdue"
    ? { label: "Prazo de aviso vencido", tone: "bad" }
    : {
        label: `Avisar até ${formatCalendarDate(signal.noticeDeadline)}`,
        tone: "warn",
      };
}

/** The sentence of one signal, and its quieter detail line when it has one. */
export function signalSentence(signal: AgendaSignal): {
  text: string;
  detail?: string;
} {
  if (signal.kind === "contract") {
    return {
      text: `O prazo para avisar sobre a renovação ${
        signal.situation === "notice_overdue" ? "venceu" : "vence"
      } em ${formatCalendarDate(signal.noticeDeadline)}. O contrato ${
        signal.number
      } termina em ${formatCalendarDate(signal.endsOn)}.`,
    };
  }
  return {
    text: `Tem ${formatCurrency(signal.overdueCents)} vencidos; o título mais antigo venceu há ${days(
      signal.maxDaysOverdue,
    )}.`,
    detail:
      signal.receivableCount === 1
        ? "1 título vencido"
        : `${signal.receivableCount} títulos vencidos`,
  };
}

/** What the message to the seller is about, without amounts or numbers. */
function subjectOf(signal: AgendaSignal): string {
  if (signal.kind === "overdue") return "há pagamentos em atraso";
  return signal.situation === "notice_overdue"
    ? "o prazo para avisar sobre a renovação do contrato venceu"
    : "o prazo para avisar sobre a renovação do contrato está perto de vencer";
}

function joinWithE(parts: string[]) {
  return parts.length <= 1
    ? parts.join("")
    : `${parts.slice(0, -1).join(", ")} e ${parts.at(-1)}`;
}

/**
 * The message for the seller. It names only the company and the subject: no
 * CNPJ, amount, contract or receivable number.
 */
export function talkMessage(matter: AgendaMatter & { seller: string }): string {
  return `${matter.seller}, sobre o cliente ${matter.companyName}: ${joinWithE(
    matter.signals.map(subjectOf),
  )}. Consegue falar com eles esta semana e me contar como foi?`;
}

/** `3 assuntos pedem a sua atenção.`; nothing for zero. */
export function openSubjectsLine(open: number): string | undefined {
  if (open <= 0) return undefined;
  return open === 1
    ? "1 assunto pede a sua atenção."
    : `${open} assuntos pedem a sua atenção.`;
}

/** `Os 5 mais urgentes de 31 assuntos.`; nothing when every one is shown. */
export function shownOfTotal(shown: number, total: number): string | undefined {
  return total > shown
    ? `Os ${shown} mais urgentes de ${total} assuntos.`
    : undefined;
}

/** `2 de 5 tratados`. */
export function handledCount(handled: number, total: number): string {
  return `${handled} de ${total} ${total === 1 ? "tratado" : "tratados"}`;
}

/** A subject as the agenda shows it, from the portal or from the examples. */
export type AgendaSubject = {
  id: string;
  signals: readonly { label: string; tone: "warn" | "bad" }[];
  customer: string;
  /** Absent when no list names the seller: then there is no message. */
  seller?: string;
  reasons: readonly { text: string; detail?: string }[];
  message?: string;
};

/** One portal subject in the words the agenda shows. */
export function toSubject(matter: AgendaMatter): AgendaSubject {
  const { seller } = matter;
  return {
    id: matter.customerCode,
    signals: matter.signals.map(signalChip),
    customer: matter.companyName,
    ...(seller ? { seller, message: talkMessage({ ...matter, seller }) } : {}),
    reasons: matter.signals.map(signalSentence),
  };
}
