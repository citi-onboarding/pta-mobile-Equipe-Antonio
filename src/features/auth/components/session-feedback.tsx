import { Text } from "react-native";

import { Button } from "@/shared/components";

import { AuthFrame } from "./auth-frame";

export function SessionFeedback({
  status,
  onRetry,
}: {
  status: "restoring" | "offline" | "unavailable";
  onRetry: () => void;
}) {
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
        accessibilityLiveRegion="polite"
        className="font-semibold text-xl text-ink"
      >
        {status === "offline"
          ? "Sem conexão"
          : "Não foi possível verificar a sessão"}
      </Text>
      <Button label="Tentar novamente" onPress={onRetry} />
    </AuthFrame>
  );
}
