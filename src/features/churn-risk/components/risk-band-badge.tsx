import { Text, View } from "react-native";

import type { ListedBand } from "../types";

/**
 * Full class names, not built from the band: Tailwind only generates the
 * classes it finds written in the source. Colors are semantic tokens (R6).
 */
const BADGE: Record<ListedBand, { name: string; box: string; text: string }> = {
  high: {
    name: "Alto",
    box: "bg-risk-high-soft",
    text: "text-risk-high-strong",
  },
  medium: {
    name: "Médio",
    box: "bg-risk-medium-soft",
    text: "text-risk-medium-strong",
  },
};

/** The band's name for the badge and for the spoken row. */
export const bandName = (band: ListedBand) => BADGE[band].name;

/**
 * The risk band as a colored badge that always writes its name, so color is
 * never the only way to tell the bands apart.
 */
export function RiskBandBadge({ band }: { band: ListedBand }) {
  const { name, box, text } = BADGE[band];

  return (
    <View
      testID="risk-band-badge"
      className={`self-start rounded-full px-3 py-1 ${box}`}
    >
      <Text className={`font-semibold text-sm ${text}`}>{name}</Text>
    </View>
  );
}
