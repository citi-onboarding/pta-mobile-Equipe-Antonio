import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { StatusIcon } from "@/shared/components";
export type IndicatorCardProps = {
  testID: string;
  title: string;
  value: string;
  detail?: string;
  isSample: boolean;
  /** "summary" spans the screen; "tile" shares a row with another card. */
  variant?: "summary" | "tile";
  /** A small drawing under the detail, part of the indicator. */
  chart?: ReactNode;
  /** Link text shown when the card can be pressed. */
  action?: string;
  /** Makes the card a button; only the risk indicator has one today. */
  onPress?: () => void;
  /** What pressing the card does, read after its label. */
  accessibilityHint?: string;
  /** More content inside the card, read apart from the indicator itself. */
  children?: ReactNode;
};

const SAMPLE_NOTICE = "dados de exemplo";
const CARD = "gap-1 rounded-lg border border-line bg-surface-raised";
const VARIANTS = {
  summary: { card: "p-4", value: "text-[32px] leading-9" },
  tile: { card: "flex-1 p-3.5", value: "text-[22px] leading-7" },
};

/**
 * Money and counts use tabular figures, so their digits line up
 * (citi-distrilux-design, "Brand rules that are not negotiable").
 */
const styles = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});

/**
 * One number of the overview: a title, the value in large type, an optional
 * line of detail and, for sample data, the "dados de exemplo" notice. The
 * period it describes is the title of its section (design decision D8).
 *
 * The card is a single accessible element whose label joins its visible
 * texts, so a screen reader reads one sentence instead of several fragments
 * (design decision D7). Colors come from the design tokens (R6).
 */
export function IndicatorCard({
  testID,
  title,
  value,
  detail,
  isSample,
  variant = "tile",
  chart,
  action,
  onPress,
  accessibilityHint,
  children,
}: IndicatorCardProps) {
  const spoken = [title, value, detail, isSample ? SAMPLE_NOTICE : undefined]
    .filter(Boolean)
    .join(", ");
  const look = VARIANTS[variant];

  const content = (
    <>
      <Text className="font-medium text-sm text-ink-muted">{title}</Text>
      <Text
        className={`font-display-extrabold text-ink ${look.value}`}
        style={styles.numbers}
      >
        {value}
      </Text>
      {detail ? (
        <Text
          className="font-medium text-[13px] leading-[18px] text-ink-muted"
          style={styles.numbers}
        >
          {detail}
        </Text>
      ) : null}
      {chart}
      {isSample ? (
        <View className="flex-row items-center gap-2">
          <StatusIcon tone="warn" />
          <Text className="shrink font-medium text-sm text-warn">
            {SAMPLE_NOTICE}
          </Text>
        </View>
      ) : null}
      {action && onPress ? (
        <Text className="mt-1 font-semibold text-sm text-azul">{action}</Text>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        className={`${CARD} ${look.card} active:bg-surface-alt`}
      >
        {content}
      </Pressable>
    );
  }

  if (children) {
    return (
      <View testID={testID} className={`${CARD} ${look.card}`}>
        <View accessible accessibilityLabel={spoken} className="gap-1">
          {content}
        </View>
        {children}
      </View>
    );
  }

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={spoken}
      className={`${CARD} ${look.card}`}
    >
      {content}
    </View>
  );
}
