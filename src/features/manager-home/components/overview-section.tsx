import type { ReactNode } from "react";
import { Text, View } from "react-native";

export type OverviewSectionProps = {
  testID: string;
  title: string;
  children: ReactNode;
};

/**
 * A titled group of indicators: the week's numbers or today's (design
 * decision D8). The title is announced as a header, so a screen reader can
 * jump between the sections. Colors come from the design tokens (R6).
 */
export function OverviewSection({
  testID,
  title,
  children,
}: OverviewSectionProps) {
  return (
    <View testID={testID} className="gap-2.5">
      <Text
        accessibilityRole="header"
        className="font-display text-base text-ink"
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
