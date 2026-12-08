import { env } from "@/config/env";
import { httpClient } from "@/services/http";

import { SAMPLE_NOTICES } from "../sample-data";
import { parseNotices } from "../schemas";
import type { NoticesSource } from "../types";

/** Reads and validates the current notice list from the configured source. */
export const getNotices: NoticesSource = async (signal) => {
  if (!env.hasConfiguredApi) {
    return {
      ...parseNotices(SAMPLE_NOTICES),
      isSample: true,
      fetchedAt: new Date(),
    };
  }

  const response = await httpClient.get<unknown>("/api/v1/notices", { signal });
  const fetchedAt = new Date();

  return {
    ...parseNotices(response),
    isSample: false,
    fetchedAt,
  };
};
