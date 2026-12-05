import { useEffect } from "react";
import { AccessibilityInfo, Text } from "react-native";

import { Button } from "@/shared/components";

import { useLogout } from "../hooks/use-logout";

import { AuthFrame } from "./auth-frame";

const TITLE = "Não foi possível apagar o acesso salvo neste aparelho";

type SignOutFailedProps = {
  onSignOut: (revoke: () => Promise<void>) => Promise<void>;
};

export function SignOutFailed({ onSignOut }: SignOutFailedProps) {
  const { signingOut, submit } = useLogout(onSignOut);

  // Announced on appearance and again when a retry ends with this still shown.
  useEffect(() => {
    if (!signingOut) AccessibilityInfo.announceForAccessibility(TITLE);
  }, [signingOut]);

  return (
    <AuthFrame>
      <Text
        accessibilityRole="alert"
        className="font-display text-2xl text-ink"
      >
        {TITLE}
      </Text>
      {signingOut ? (
        <Text
          accessibilityLiveRegion="polite"
          className="font-medium text-sm text-ink-muted"
        >
          Saindo…
        </Text>
      ) : null}
      <Button
        accessibilityLabel="Tentar novamente"
        label="Tentar novamente"
        loading={signingOut}
        onPress={() => void submit()}
      />
    </AuthFrame>
  );
}
