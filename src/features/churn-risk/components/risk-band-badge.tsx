import { Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { colors } from "@/styles/tokens";

import type { ListedBand } from "../types";

type IconShape = "triangle" | "circle";

/**
 * Full class names, not built from the band: Tailwind only generates the
 * classes it finds written in the source. Colors are semantic tokens (R6);
 * `Svg` takes no className, so the icon gets the raw token value.
 */
const BADGE: Record<
  ListedBand,
  { name: string; box: string; text: string; icon: IconShape; ink: string }
> = {
  high: {
    name: "Alto",
    box: "bg-risk-high-soft",
    text: "text-risk-high-strong",
    icon: "triangle",
    ink: colors.risk.high.strong,
  },
  medium: {
    name: "Médio",
    box: "bg-risk-medium-soft",
    text: "text-risk-medium-strong",
    icon: "circle",
    ink: colors.risk.medium.strong,
  },
};

/** The band's name for the badge and for the spoken row. */
export const bandName = (band: ListedBand) => BADGE[band].name;

/**
 * An alert mark in a 24-unit box: a triangle or a circle around an
 * exclamation point. The shape tells the bands apart without color (design D6).
 */
function AlertIcon({ shape, color }: { shape: IconShape; color: string }) {
  return (
    <Svg
      testID={`risk-band-icon-${shape}`}
      width={14}
      height={14}
      viewBox="0 0 24 24"
      color={color}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shape === "triangle" ? (
        <Path d="M12 3 22 20.5H2Z" />
      ) : (
        <Circle cx={12} cy={12} r={9.5} />
      )}
      <Path
        d={
          shape === "triangle" ? "M12 9.5v4.5M12 17.5h0" : "M12 7.5v5M12 16.5h0"
        }
      />
    </Svg>
  );
}

/**
 * The risk band as a colored badge with an alert icon and its name, so color
 * is never the only way to tell the bands apart. The icon is hidden from
 * screen readers: the name already says the band.
 */
export function RiskBandBadge({ band }: { band: ListedBand }) {
  const { name, box, text, icon, ink } = BADGE[band];

  return (
    <View
      testID="risk-band-badge"
      className={`flex-row items-center gap-1 self-start rounded-full px-3 py-1 ${box}`}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <AlertIcon shape={icon} color={ink} />
      </View>
      <Text className={`font-semibold text-sm ${text}`}>{name}</Text>
    </View>
  );
}
