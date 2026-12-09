import { Pressable, Text, View } from "react-native";

/**
 * A few exclusive choices in one pill, such as the risk band. It is a radio
 * group, so a screen reader says which choice is selected; the choice is
 * also shown by a filled segment, not by color alone.
 */
export function SegmentedControl({
  label,
  choices,
  value,
  onChange,
  testID,
}: {
  label: string;
  choices: readonly string[];
  value: string;
  onChange: (value: string) => void;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="flex-row gap-1 rounded-full border border-line bg-surface-alt p-1"
    >
      {choices.map((choice) => {
        const selected = value === choice;
        return (
          <Pressable
            key={choice}
            accessibilityRole="radio"
            accessibilityLabel={choice}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(choice)}
            className={`min-h-11 flex-1 items-center justify-center rounded-full px-3 ${selected ? "bg-azul" : ""}`}
          >
            <Text
              className={`font-display text-[15px] ${selected ? "text-on-azul" : "text-ink"}`}
            >
              {choice}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
