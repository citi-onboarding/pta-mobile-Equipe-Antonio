import { Text } from "react-native";

import { useTokens } from "@/styles/tokens";

import { formatBRL, glowLevel } from "./orders-data";

/** An order total whose color and glow grow with its value. */
export function OrderTotal({
  cents,
  large = false,
}: {
  cents: number;
  large?: boolean;
}) {
  const { ink, energia, azul } = useTokens();
  const level = glowLevel(cents);
  const color = level === 0 ? ink : level === 1 ? energia : azul;
  return (
    <Text
      testID="order-total"
      accessibilityLabel={formatBRL(cents)}
      className={
        large ? "font-display-semibold text-2xl" : "font-medium text-base"
      }
      style={{
        color,
        fontVariant: ["tabular-nums"],
        ...(level === 2
          ? {
              textShadowColor: azul,
              textShadowRadius: 12,
              textShadowOffset: { width: 0, height: 0 },
            }
          : null),
      }}
    >
      {formatBRL(cents)}
    </Text>
  );
}
