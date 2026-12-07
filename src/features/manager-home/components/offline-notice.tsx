import { useEffect } from "react";
import { AccessibilityInfo, Text, View } from "react-native";

import { StatusIcon } from "@/shared/components";
import { describeFetchedTime } from "../update-time";

const TITLE = "Sem conexão";
const MESSAGE = "Mostrando os últimos números carregados.";
const NOTICE = `${TITLE}. ${MESSAGE}`;

/**
 * Announces the connection loss once. A dated notice identifies a saved
 * reading; the undated notice describes figures already loaded in memory.
 * Native screen readers use the explicit announcement, and browsers use the
 * alert role.
 */
export function OfflineNotice({ fetchedAt }: { fetchedAt?: string }) {
  const title = fetchedAt
    ? `${TITLE} · ${describeFetchedTime(new Date(fetchedAt))}`
    : TITLE;
  const notice = fetchedAt ? title : NOTICE;
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(notice);
  }, [notice]);

  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={notice}
      className="flex-row items-start gap-2 rounded-lg bg-warn-bg p-4"
    >
      <StatusIcon tone="warn" />
      <View className="min-w-0 flex-1 gap-1">
        <Text className="font-display-semibold text-base text-warn">
          {title}
        </Text>
        {fetchedAt ? null : (
          <Text className="font-medium text-sm text-warn">{MESSAGE}</Text>
        )}
      </View>
    </View>
  );
}
