import { useState } from "react";

import { formatClockTime } from "@/shared/utils";

import { getSampleAgenda } from "../sample-data";

/**
 * What the manager marked as handled. Nothing is stored or sent: the marks
 * last only while the overview stays open.
 */
export function useWeeklyAgenda() {
  const subjects = getSampleAgenda();
  const [handledAt, setHandledAt] = useState<Record<string, string>>({});

  return {
    subjects,
    handledAt,
    handledCount: Object.keys(handledAt).length,
    openCount: subjects.length - Object.keys(handledAt).length,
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
