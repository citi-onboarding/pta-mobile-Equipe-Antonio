import { Pressable, StyleSheet, Text, View } from "react-native";

import { cardClassName, StatusIcon } from "@/shared/components";

import { getNotices } from "../api/get-notices";
import { useNotices } from "../hooks/use-notices";
import type { NoticesSource } from "../types";

export type NoticesShortcutProps = {
  source?: NoticesSource;
  focused: boolean;
  onPress: () => void;
};

const SAMPLE_NOTICE = "dados de exemplo";
const styles = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});

export function NoticesShortcut({
  source = getNotices,
  focused,
  onPress,
}: NoticesShortcutProps) {
  const { state } = useNotices({ source, active: focused });
  const success = state.status === "success";
  const count = success ? state.notices.length : undefined;
  const isSample = success && state.isSample;
  const label = count === undefined ? "Avisos" : `Avisos (${count})`;
  const accessibleName = [label, isSample ? SAMPLE_NOTICE : undefined]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      testID="notices-shortcut"
      accessibilityRole="button"
      accessibilityLabel={accessibleName}
      accessibilityHint="abre a lista de avisos"
      onPress={onPress}
      className={`${cardClassName} gap-1 active:bg-surface-alt`}
    >
      <Text className="font-display-semibold text-[13px] leading-4 text-ink-muted">
        {label}
      </Text>
      {isSample ? (
        <View className="flex-row items-center gap-2">
          <StatusIcon tone="warn" />
          <Text className="font-medium text-sm text-warn">{SAMPLE_NOTICE}</Text>
        </View>
      ) : null}
      {count !== undefined ? (
        <Text
          className="font-semibold text-3xl text-ink"
          style={styles.numbers}
        >
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}
