import { Text, View } from "react-native";

export type IndicatorCardProps = {
  testID: string;
  title: string;
  value: string;
  detail?: string;
};

/**
 * One number of the overview: a title, the value in large type, and an
 * optional line of detail. Colors come from the design tokens (R6).
 */
export function IndicatorCard({
  testID,
  title,
  value,
  detail,
}: IndicatorCardProps) {
  return (
    <View
      testID={testID}
      className="gap-1 rounded-lg border border-line bg-surface p-4"
    >
      <Text className="font-medium text-sm text-ink-muted">{title}</Text>
      <Text className="font-semibold text-3xl text-ink">{value}</Text>
      {detail ? (
        <Text className="font-sans text-sm text-ink">{detail}</Text>
      ) : null}
    </View>
  );
}
