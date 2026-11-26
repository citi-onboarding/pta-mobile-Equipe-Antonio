import { Text, View } from "react-native";

export type IndicatorCardProps = {
  testID: string;
  title: string;
  value: string;
  detail?: string;
  isSample: boolean;
};

const SAMPLE_NOTICE = "dados de exemplo";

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
}: IndicatorCardProps) {
  const spoken = [title, value, detail, isSample ? SAMPLE_NOTICE : undefined]
    .filter(Boolean)
    .join(", ");

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={spoken}
      className="gap-1 rounded-lg border border-line bg-surface p-4"
    >
      <Text className="font-medium text-sm text-ink-muted">{title}</Text>
      <Text className="font-semibold text-3xl text-ink">{value}</Text>
      {detail ? (
        <Text className="font-sans text-sm text-ink">{detail}</Text>
      ) : null}
      {isSample ? (
        <Text className="font-sans text-xs text-warning">{SAMPLE_NOTICE}</Text>
      ) : null}
    </View>
  );
}
