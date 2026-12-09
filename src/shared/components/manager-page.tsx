import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FadeInView } from "./fade-in-view";
import { PageBackground } from "./page-background";

export function ManagerPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const { bottom, left, right } = useSafeAreaInsets();
  return (
    <PageBackground>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: bottom + 24,
          paddingLeft: left + 16,
          paddingRight: right + 16,
          gap: 16,
        }}
      >
        <View className="gap-1">
          <Text className="font-display-semibold text-xs uppercase tracking-widest text-azul">
            {eyebrow}
          </Text>
          <Text
            accessibilityRole="header"
            className="font-display-extrabold text-3xl leading-9 text-ink"
          >
            {title}
          </Text>
          {description ? <Copy>{description}</Copy> : null}
        </View>
        <FadeInView testID="page-enter" className="gap-4">
          {children}
        </FadeInView>
      </ScrollView>
    </PageBackground>
  );
}

export function ExampleNotice({
  children = "Dados de exemplo",
}: {
  children?: string;
}) {
  return (
    <View className="rounded-md border border-dashed border-line-forte px-3 py-2">
      <Copy>{children}</Copy>
    </View>
  );
}

export function Panel({
  title,
  children,
  accent = false,
  testID,
}: {
  title?: string;
  children: ReactNode;
  accent?: boolean;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      className={`gap-3 rounded-lg border border-line bg-surface-raised p-4 ${accent ? "border-l-4 border-l-azul" : ""}`}
    >
      {title ? (
        <Text
          accessibilityRole="header"
          className="font-display text-lg text-ink"
        >
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

export function Copy({ children }: { children: ReactNode }) {
  return (
    <Text className="font-sans text-base leading-5 text-ink-muted">
      {children}
    </Text>
  );
}

export function Fact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-0.5">
      <Text className="font-display-semibold text-xs text-ink-muted">
        {label}
      </Text>
      <Text
        className="font-medium text-base text-ink"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {children}
      </Text>
    </View>
  );
}

export function SearchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View className="gap-1">
      <Text className="font-display-semibold text-sm text-ink">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        accessibilityLabel={label}
        className="min-h-12 rounded-md border border-line-forte bg-surface px-3 font-sans text-base text-ink"
      />
    </View>
  );
}

export function FilterGroup({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="gap-2"
    >
      <Text className="font-display-semibold text-sm text-ink">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {choices.map((choice) => (
          <Pressable
            key={choice}
            accessibilityRole="radio"
            accessibilityLabel={choice}
            accessibilityState={{ checked: value === choice }}
            className={
              value === choice
                ? "min-h-12 justify-center rounded-md border border-azul bg-surface-alt px-3"
                : "min-h-12 justify-center rounded-md border border-line-forte px-3"
            }
            onPress={() => onChange(choice)}
          >
            <Text className="font-display-semibold text-sm text-ink">
              {choice}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
