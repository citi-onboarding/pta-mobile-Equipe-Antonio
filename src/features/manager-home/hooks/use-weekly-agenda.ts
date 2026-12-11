import { useState } from "react";

import { formatClockTime } from "@/shared/utils";

import {
  AGENDA_LIMIT,
  rankAgenda,
  toSubject,
  type AgendaSubject,
} from "../agenda";
import { getSampleAgenda } from "../sample-data";
import type { ManagerOverview } from "../types";

type AgendaContent =
  | { status: "loading" | "failed"; isSample: false; subjects: []; total: 0 }
  | {
      status: "ready";
      isSample: boolean;
      subjects: readonly AgendaSubject[];
      total: number;
    };

/**
 * The subjects of the overview: the portal's beside a validated reading, the
 * examples beside example figures. Contracts that could not be read leave the
 * agenda failed, or loading while the overview is read again.
 */
function contentOf(
  overview: ManagerOverview | undefined,
  refreshing: boolean,
): AgendaContent {
  if (overview?.isSample) {
    const subjects = getSampleAgenda();
    return {
      status: "ready",
      isSample: true,
      subjects,
      total: subjects.length,
    };
  }
  if (!overview?.contracts) {
    return {
      status: !overview || refreshing ? "loading" : "failed",
      isSample: false,
      subjects: [],
      total: 0,
    };
  }
  const ranked = rankAgenda({
    contracts: overview.contracts,
    overdue: overview.overdueDetails ?? [],
  });
  return {
    status: "ready",
    isSample: false,
    subjects: ranked.slice(0, AGENDA_LIMIT).map(toSubject),
    total: ranked.length,
  };
}

/**
 * What the manager marked as handled, by customer code. Nothing is stored or
 * sent: the marks last only while the overview stays open.
 */
export function useWeeklyAgenda(
  overview: ManagerOverview | undefined,
  refreshing = false,
) {
  const content = contentOf(overview, refreshing);
  const [handledAt, setHandledAt] = useState<Record<string, string>>({});
  // Only the listed subjects can be handled, so a mark on a subject that a
  // new reading dropped no longer counts.
  const handledCount = content.subjects.filter(
    ({ id }) => handledAt[id] !== undefined,
  ).length;

  return {
    ...content,
    handledAt,
    handledCount,
    openCount: content.total - handledCount,
    handle: (id: string) =>
      setHandledAt((current) => ({
        ...current,
        [id]: formatClockTime(new Date()),
      })),
    undo: (id: string) =>
      setHandledAt((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      }),
  };
}

export type WeeklyAgendaState = ReturnType<typeof useWeeklyAgenda>;
