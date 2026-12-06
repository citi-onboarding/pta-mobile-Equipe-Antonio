import type { ReactNode } from "react";
import { Text, View } from "react-native";
import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { Button } from "@/shared/components";

import { useLogout } from "../hooks/use-logout";

type SignOutBarProps = {
  onSignOut: (revoke: () => Promise<void>) => Promise<void>;
  children: ReactNode;
};

export function SignOutBar({ onSignOut, children }: SignOutBarProps) {
  const insets = useSafeAreaInsets();
  const { signingOut, submit } = useLogout(onSignOut);

  return (
    <View className="flex-1 bg-surface">
      <View className="flex-1">
        {/* The bar owns the bottom inset, so the screens must not pad it too. */}
        <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>
          {children}
        </SafeAreaInsetsContext.Provider>
      </View>
      <View
        testID="sign-out-bar"
        className="border-t border-line bg-surface"
        style={{
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
          paddingLeft: insets.left + 16,
          paddingRight: insets.right + 16,
        }}
      >
        {signingOut ? (
          <Text
            accessibilityLiveRegion="polite"
            className="mb-2 font-medium text-sm text-ink-muted"
          >
            Saindo…
          </Text>
        ) : null}
        <Button
          variant="secondary"
          label="Sair"
          accessibilityLabel="Sair"
          loading={signingOut}
          testID="sign-out"
          onPress={() => void submit()}
        />
      </View>
    </View>
  );
}
