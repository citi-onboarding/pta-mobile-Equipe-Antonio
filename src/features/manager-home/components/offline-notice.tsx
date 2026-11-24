import { Text, View } from "react-native";

const TITLE = "Sem conexão";
const MESSAGE = "Mostrando os últimos números carregados.";

/**
 * Tells the manager the phone is offline and that the numbers on screen are
 * the last ones loaded (US-016). The rest of the screen stays as it was.
 *
 * It is an alert with a polite live region, so a screen reader announces it
 * without interrupting what it is reading (design decision D7).
 */
export function OfflineNotice() {
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${TITLE}. ${MESSAGE}`}
      className="gap-1 rounded-lg bg-warning-soft p-4"
    >
      <Text className="font-semibold text-base text-warning-strong">
        {TITLE}
      </Text>
      <Text className="font-sans text-sm text-warning-strong">{MESSAGE}</Text>
    </View>
  );
}
