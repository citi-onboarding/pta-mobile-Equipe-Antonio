import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components";

import { ThemedModal } from "./themed-modal";

/** A titled sheet over the bottom of the screen, closed by "Fechar". */
export function BottomSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { bottom } = useSafeAreaInsets();

  return (
    <ThemedModal onClose={onClose} className="flex-1 justify-end">
      <View
        accessibilityViewIsModal
        className="max-h-[70%] gap-3 rounded-t-lg bg-surface-raised px-4 pt-3"
        style={{ paddingBottom: bottom + 24 }}
      >
        <View className="h-1 w-10 self-center rounded-full bg-line-forte" />
        <Text
          accessibilityRole="header"
          className="font-display text-xl text-ink"
        >
          {title}
        </Text>
        {children}
        <Button variant="secondary" label="Fechar" onPress={onClose} />
      </View>
    </ThemedModal>
  );
}
