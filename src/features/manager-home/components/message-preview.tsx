import { Text, View } from "react-native";

import { BottomSheet } from "./bottom-sheet";

/** A bottom sheet with the message for the seller. It only shows the text. */
export function MessagePreview({
  seller,
  message,
  note,
  onClose,
}: {
  seller: string;
  message: string;
  /** Says that nothing is sent. */
  note: string;
  onClose: () => void;
}) {
  return (
    <BottomSheet title={`Mensagem para ${seller}`} onClose={onClose}>
      <View className="rounded-md border border-line-forte bg-surface px-3 py-2.5">
        <Text className="font-sans text-[15px] leading-[22px] text-ink">
          {message}
        </Text>
      </View>
      <Text className="font-sans text-[13px] leading-[18px] text-ink-muted">
        {note}
      </Text>
    </BottomSheet>
  );
}
