import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "./closed-week";
import type { Week } from "./types";
import { describeWeekChange } from "./week-comparison";

const MAX_ROWS = 5;

type Row = { name: string; totalCents: number };

function describeRows(label: string, rows: Row[] | undefined): string | null {
  const top = (rows ?? [])
    .filter(({ totalCents }) => totalCents > 0)
    .sort((a, b) => b.totalCents - a.totalCents)
    .slice(0, MAX_ROWS);
  if (top.length === 0) return null;
  const items = top
    .map(({ name, totalCents }) => `${name} ${formatCurrency(totalCents)}`)
    .join("; ");
  return `${label}: ${items}.`;
}

/**
 * The chosen week as plain text ready to paste into a chat or an e-mail: the
 * total, the comparison with the week before, and up to five sellers and
 * states by revenue.
 */
export function buildWeekSummaryText({
  week,
  revenueCents,
  previousCents,
  isSample,
  sellers,
  states,
}: {
  week: Week;
  revenueCents: number;
  previousCents: number;
  isSample: boolean;
  sellers?: Row[];
  states?: Row[];
}): string {
  const change = describeWeekChange(revenueCents, previousCents, {
    wholePercent: isSample,
  });
  const comparison = change ? `, ${change}` : "";
  const head = `Semana de ${formatIsoDayMonth(week.start)} a ${formatIsoDayMonth(week.end)} — faturamento ${formatCurrency(revenueCents)}${comparison}.`;
  const parts = [
    head,
    describeRows("Por vendedor", sellers),
    describeRows("Por estado", states),
  ].filter((part): part is string => part !== null);
  const text = parts.join(" ");
  return isSample ? `Dados de exemplo · ${text}` : text;
}
