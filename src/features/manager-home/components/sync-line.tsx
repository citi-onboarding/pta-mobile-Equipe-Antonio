import { Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useTokens } from "@/styles/tokens";

/** When the numbers were obtained, with a button that fetches them again. */
export function SyncLine({
  text,
  refreshing,
  onRefresh,
}: {
  text: string;
  refreshing: boolean;
  onRefresh?: () => void;
}) {
  const tokens = useTokens();

  return (
    <View testID="sync-line" className="flex-row items-center gap-3">
      <Text className="flex-1 font-medium text-sm text-ink">{text}</Text>
      {onRefresh ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Atualizar números"
          accessibilityState={{ busy: refreshing, disabled: refreshing }}
          disabled={refreshing}
          onPress={onRefresh}
          className={`size-11 items-center justify-center rounded-md border border-line-forte active:bg-surface-alt ${refreshing ? "opacity-60" : ""}`}
        >
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            color={tokens.ink}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" />
          </Svg>
        </Pressable>
      ) : null}
    </View>
  );
}
