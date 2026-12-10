import { Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useTokens } from "@/styles/tokens";

import type { ContractSituation } from "./contract-status";

const circle = "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z";

export const situationStyle = {
  noticeOverdue: {
    label: "Prazo de aviso vencido",
    tone: "bad",
    fill: "bg-bad-bg",
    text: "text-bad",
    paths: ["M12 3 22 20.5H2Z", "M12 9.5v4.5M12 17.5h0"],
  },
  noticeSoon: {
    label: "Avisar em até 30 dias",
    tone: "warn",
    fill: "bg-warn-bg",
    text: "text-warn",
    paths: [circle, "M12 7.5v5M12 16.5h0"],
  },
  onTrack: {
    label: "Em dia",
    tone: "ok",
    fill: "bg-ok-bg",
    text: "text-ok",
    paths: [circle, "M8 12l2.5 2.5L16 9"],
  },
  expired: {
    label: "Vencido",
    tone: "neutral",
    fill: "bg-surface-alt border border-line-forte",
    text: "text-ink",
    paths: [circle, "M9 9l6 6M15 9l-6 6"],
  },
} as const;

/** Decorative icon of a situation; the text next to it carries the meaning. */
function SituationIcon({ situation }: { situation: ContractSituation }) {
  const tokens = useTokens();
  const { tone, paths } = situationStyle[situation];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        aria-hidden
        width={14}
        height={14}
        viewBox="0 0 24 24"
        color={tone === "neutral" ? tokens.inkMuted : tokens[tone]}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((d) => (
          <Path key={d} d={d} />
        ))}
      </Svg>
    </View>
  );
}

export function SituationChip({
  situation,
  label,
  detail,
  testID,
}: {
  situation: ContractSituation;
  label: string;
  /** A second line under the label, such as a date. */
  detail?: string;
  testID?: string;
}) {
  const { fill, text } = situationStyle[situation];
  return (
    <View
      testID={testID}
      className={`flex-row items-center gap-1.5 self-start rounded-2xl px-2.5 py-1 ${fill}`}
    >
      <SituationIcon situation={situation} />
      <View className="shrink">
        <Text className={`font-display-semibold text-[13px] leading-4 ${text}`}>
          {label}
        </Text>
        {detail ? (
          <Text
            className={`font-display-semibold text-[13px] leading-4 ${text}`}
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
