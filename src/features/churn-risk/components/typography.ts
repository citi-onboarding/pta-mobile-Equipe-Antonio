import { StyleSheet } from "react-native";

/**
 * Counts and dates use tabular figures, so their digits line up from row to
 * row (citi-distrilux-design, quantities).
 */
export const typography = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});
