import { Text, View } from "react-native";

import { cardClassName, StatusChip } from "@/shared/components";

import type { Notice } from "../types";

export function NoticeRow({ notice }: { notice: Notice }) {
  const tone = notice.kind === "contract_notice_overdue" ? "bad" : "warn";

  return (
    <View
      accessible
      accessibilityLabel={`${notice.title}, ${notice.detail}`}
      className={`${cardClassName} gap-3`}
    >
      <StatusChip tone={tone} label={notice.title} />
      <Text className="font-sans text-base text-ink">{notice.detail}</Text>
    </View>
  );
}
