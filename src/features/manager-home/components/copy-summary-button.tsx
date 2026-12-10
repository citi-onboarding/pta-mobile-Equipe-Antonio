import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { canCopyText } from "@/shared/utils";
import { useTokens } from "@/styles/tokens";

import { useCopySummary } from "../hooks/use-copy-summary";

/** Copies the chosen week's summary; the notice goes away with the week. */
export function CopySummaryButton({
  text,
  resetKey,
}: {
  text: string;
  /** Changes with the week; the notice is dropped when it does. */
  resetKey: string;
}) {
  const tokens = useTokens();
  const { notice, copy, clear } = useCopySummary();
  // On a phone the share sheet stands in for the clipboard.
  const label = canCopyText() ? "Copiar resumo" : "Compartilhar resumo";

  useEffect(() => {
    clear();
  }, [resetKey, clear]);

  return (
    <View className="items-start gap-1.5">
      <Pressable
        testID="copy-summary"
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => void copy(text)}
        className="min-h-11 flex-row items-center gap-2 rounded-md border border-line-forte px-4 active:bg-surface-alt"
      >
        <Svg
          width={18}
          height={18}
          viewBox="0 0 24 24"
          color={tokens.ink}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Rect x={9} y={9} width={11} height={11} rx={2} />
          <Path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </Svg>
        <Text className="font-medium text-sm text-ink">{label}</Text>
      </Pressable>
      {notice ? (
        <Text
          testID="copy-summary-notice"
          accessibilityLiveRegion="polite"
          className="font-sans text-[13px] leading-[18px] text-ink-muted"
        >
          {notice}
        </Text>
      ) : null}
    </View>
  );
}
