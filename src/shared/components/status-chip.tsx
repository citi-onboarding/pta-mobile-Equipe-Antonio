import { Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useTokens } from "@/styles/tokens";

type StatusTone = "ok" | "warn" | "bad";

const chipColors = {
  ok: { fill: "bg-ok-bg", label: "text-ok" },
  warn: { fill: "bg-warn-bg", label: "text-warn" },
  bad: { fill: "bg-bad-bg", label: "text-bad" },
};

const circle = "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z";
const marks = {
  ok: { outline: circle, center: "M8 12l2.5 2.5L16 9" },
  warn: { outline: circle, center: "M12 7.5v5M12 16.5h0" },
  bad: { outline: "M12 3 22 20.5H2Z", center: "M12 9.5v4.5M12 17.5h0" },
};

export function StatusIcon({ tone }: { tone: StatusTone }) {
  const tokens = useTokens();
  const { outline, center } = marks[tone];

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        testID={`status-chip-icon-${tone}`}
        width={14}
        height={14}
        viewBox="0 0 24 24"
        color={tokens[tone]}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={outline} />
        <Path d={center} />
      </Svg>
    </View>
  );
}

export function StatusChip({
  tone,
  label,
  testID,
}: {
  tone: StatusTone;
  label: string;
  testID?: string;
}) {
  const style = chipColors[tone];

  return (
    <View
      accessible
      accessibilityLabel={label}
      testID={testID}
      className={`min-h-[26px] flex-row items-center gap-1.5 rounded-full px-2.5 ${style.fill}`}
    >
      <StatusIcon tone={tone} />
      <Text
        className={`shrink font-display-semibold text-[13px] leading-4 ${style.label}`}
      >
        {label}
      </Text>
    </View>
  );
}
