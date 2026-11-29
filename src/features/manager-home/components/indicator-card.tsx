import { Pressable, StyleSheet, Text, View } from "react-native";

export type IndicatorCardProps = {
  testID: string;
  title: string;
  value: string;
  detail?: string;
  isSample: boolean;
  /** Makes the card a button; only the risk indicator has one today. */
  onPress?: () => void;
  /** What pressing the card does, read after its label. */
  accessibilityHint?: string;
};

const SAMPLE_NOTICE = "dados de exemplo";
const CARD = "gap-1 rounded-lg border border-line bg-surface p-4";

/**
 * Money and counts use tabular figures, so their digits line up
 * (citi-distrilux-design, "Brand rules that are not negotiable").
 */
const styles = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});

/**
 * One number of the overview: a title, the value in large type, an optional
 * line of detail and, for sample data, the "dados de exemplo" notice. The
 * period it describes is the title of its section (design decision D8).
 *
 * The card is a single accessible element whose label joins its visible
 * texts, so a screen reader reads one sentence instead of several fragments
 * (design decision D7). Colors come from the design tokens (R6).
 */
export function IndicatorCard({
  testID,
  title,
  value,
  detail,
  isSample,
  onPress,
  accessibilityHint,
}: IndicatorCardProps) {
  const spoken = [title, value, detail, isSample ? SAMPLE_NOTICE : undefined]
    .filter(Boolean)
    .join(", ");

  const content = (
    <>
      <Text className="font-medium text-sm text-ink-muted">{title}</Text>
      <Text className="font-semibold text-3xl text-ink" style={styles.numbers}>
        {value}
      </Text>
      {detail ? (
        <Text className="font-sans text-sm text-ink" style={styles.numbers}>
          {detail}
        </Text>
      ) : null}
      {isSample ? (
        <Text className="font-sans text-xs text-warning">{SAMPLE_NOTICE}</Text>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        className={`${CARD} active:bg-background`}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={spoken}
      className={CARD}
    >
      {content}
    </View>
  );
}
