import { useEffect } from "react";
import { AccessibilityInfo, Text, View } from "react-native";

import { StatusIcon } from "@/shared/components";
const TITLE = "Sem conexão";
const MESSAGE = "Mostrando os últimos números carregados.";
const NOTICE = `${TITLE}. ${MESSAGE}`;

/**
 * Tells the manager the phone is offline and that the numbers on screen are
 * the last ones loaded (US-016). The rest of the screen stays as it was.
 *
 * The screen mounts it when the connection is lost, so the screen reader says
 * it once, then, without the manager moving to it: TalkBack and VoiceOver
 * through `announceForAccessibility`, browsers through the `alert` role. A live
 * region alone was not announced on Android (design decision D7) and would add
 * a second reading where it is.
 */
export function OfflineNotice() {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(NOTICE);
  }, []);

  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={NOTICE}
      className="flex-row items-start gap-2 rounded-lg bg-warn-bg p-4"
    >
      <StatusIcon tone="warn" />
      <View className="min-w-0 flex-1 gap-1">
        <Text className="font-display-semibold text-base text-warn">
          {TITLE}
        </Text>
        <Text className="font-medium text-sm text-warn">{MESSAGE}</Text>
      </View>
    </View>
  );
}
