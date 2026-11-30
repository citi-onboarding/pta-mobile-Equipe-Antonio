import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { cardClassName } from "@/shared/components";

export function AuthFrame({ children }: { children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-surface"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow justify-center px-4"
        contentContainerStyle={{
          paddingTop: top + 24,
          paddingBottom: bottom + 24,
        }}
      >
        <View className={`w-full max-w-md self-center gap-4 ${cardClassName}`}>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
