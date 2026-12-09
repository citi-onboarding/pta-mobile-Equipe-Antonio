import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * The sign-in page: the form on the dark page itself, with the city scene
 * across the foot of it. Other session screens keep the panel in `AuthFrame`.
 */
export function LoginStage({
  children,
  scene,
}: {
  children: ReactNode;
  scene: ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-surface"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow"
      >
        <View
          className="w-full max-w-md grow gap-4 self-center px-6"
          style={{ paddingTop: top + 32, paddingBottom: 24 }}
        >
          {children}
        </View>
        <View style={{ paddingBottom: bottom }}>{scene}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
