import { useEffect } from "react";
import { AccessibilityInfo, Text } from "react-native";

import { Button } from "@/shared/components";

import { AuthFrame } from "./auth-frame";

export function SessionFeedback({
  status,
  onRetry,
}: {
  status: "restoring" | "offline" | "unavailable";
  onRetry: () => void;
}) {
  const title =
    status === "offline"
      ? "Sem conexão"
      : status === "unavailable"
        ? "Não foi possível verificar a sessão"
        : null;

  // A live region alone is not announced on Android (manager-home design D7).
  useEffect(() => {
    if (title) AccessibilityInfo.announceForAccessibility(title);
  }, [title]);

  if (status === "restoring") {
    return (
      <AuthFrame>
        <Text
          accessibilityLiveRegion="polite"
          className="font-medium text-base text-ink"
        >
          Verificando sua sessão…
        </Text>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <Text
        accessibilityRole="alert"
        className="font-semibold text-xl text-ink"
      >
        {title}
      </Text>
      <Button
        accessibilityLabel="Tentar novamente"
        label="Tentar novamente"
        onPress={onRetry}
      />
    </AuthFrame>
  );
}
