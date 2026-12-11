import { View } from "react-native";

import { DECORATIVE } from "./decorative";

/** More dots than this stop adding information on a phone-wide tile. */
const MAX_DOTS = 24;

/**
 * One dot per at-risk customer, high risk first. The counts are written in
 * words beside it, so the dots are only a picture.
 */
export function RiskDots({ high, medium }: { high: number; medium: number }) {
  const shownHigh = Math.min(high, MAX_DOTS);
  const shownMedium = Math.min(medium, MAX_DOTS - shownHigh);

  return (
    <View
      testID="risk-dots"
      {...DECORATIVE}
      className="mt-1.5 flex-row flex-wrap gap-1"
    >
      {Array.from({ length: shownHigh }, (_, index) => (
        <View
          key={`high-${index}`}
          testID="risk-dot-high"
          className="size-2 rounded-full bg-warn"
        />
      ))}
      {Array.from({ length: shownMedium }, (_, index) => (
        <View
          key={`medium-${index}`}
          testID="risk-dot-medium"
          className="size-2 rounded-full bg-line-forte"
        />
      ))}
    </View>
  );
}
