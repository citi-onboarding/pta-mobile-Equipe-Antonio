import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { BottomSheet } from "./bottom-sheet";

const ALL = "Todos";

/** A field that opens a bottom sheet with one option per name, plus "Todos". */
export function SalesFilter({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  /** The chosen name, or null for all of them. */
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const [isOpen, setOpen] = useState(false);
  const chosen = value ?? ALL;
  const close = () => setOpen(false);

  return (
    <View className="min-w-[130px] flex-1 gap-1">
      <Text className="font-display text-[13px] text-ink-muted">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${chosen}`}
        onPress={() => setOpen(true)}
        className="min-h-11 flex-row items-center justify-between gap-2 rounded-md border border-line-forte bg-surface px-3"
      >
        <Text numberOfLines={1} className="flex-1 font-sans text-sm text-ink">
          {chosen}
        </Text>
        <Text className="font-sans text-xs text-ink-muted">▾</Text>
      </Pressable>
      {isOpen ? (
        <BottomSheet title={label} onClose={close}>
          <ScrollView accessibilityRole="radiogroup">
            {[ALL, ...options].map((option) => (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityLabel={option}
                accessibilityState={{ checked: option === chosen }}
                aria-checked={option === chosen}
                onPress={() => {
                  onChange(option === ALL ? null : option);
                  close();
                }}
                className="min-h-12 flex-row items-center justify-between border-b border-line"
              >
                <Text className="font-sans text-base text-ink">{option}</Text>
                {option === chosen ? (
                  <Text className="font-sans text-base text-azul">✓</Text>
                ) : null}
              </Pressable>
            ))}
          </ScrollView>
        </BottomSheet>
      ) : null}
    </View>
  );
}
