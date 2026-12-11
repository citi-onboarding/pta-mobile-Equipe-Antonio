import { StatusChip } from "@/shared/components";

import type { ListedBand } from "../types";

const bands = {
  high: { label: "Alto", tone: "bad" },
  medium: { label: "Médio", tone: "warn" },
} as const;

/** The band's name for the badge and for the spoken row. */
export const bandName = (band: ListedBand) => bands[band].label;

export function RiskBandBadge({ band }: { band: ListedBand }) {
  const { label, tone } = bands[band];
  return (
    <StatusChip
      testID="risk-band-badge"
      tone={tone}
      label={`Risco ${label.toLowerCase()}`}
    />
  );
}
