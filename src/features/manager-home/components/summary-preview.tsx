import { Text, View } from "react-native";

import { BottomSheet } from "./bottom-sheet";
import { CopySummaryButton } from "./copy-summary-button";

/**
 * The week's summary for the board and the button that copies it, exactly as
 * shown. The app sends nothing.
 */
export function SummaryPreview({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  return (
    <BottomSheet title="Resumo da semana para a diretoria" onClose={onClose}>
      <View className="rounded-md border border-line-forte bg-surface px-3 py-2.5">
        <Text
          testID="summary-message"
          className="font-sans text-[15px] leading-[22px] text-ink"
        >
          {message}
        </Text>
      </View>
      <CopySummaryButton text={message} resetKey={message} />
      <Text className="font-sans text-[13px] leading-[18px] text-ink-muted">
        O app não envia nada: copie e cole onde quiser.
      </Text>
    </BottomSheet>
  );
}
