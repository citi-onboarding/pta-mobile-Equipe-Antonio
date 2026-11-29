import { ActivityIndicator, Pressable, Text } from "react-native";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  /** What the button does, when its label alone does not say it. */
  accessibilityHint?: string;
};

// Colors come from the tokens through utility classes (R6) — no hex here.
// Every label meets WCAG AA (4.5:1) at rest and while pressed, on `surface`
// and `background`; `brand` alone (3.62–3.95:1) does not.
const container: Record<ButtonVariant, string> = {
  primary: "bg-brand-dark active:bg-brand-pressed",
  secondary: "bg-surface border border-brand-dark active:bg-background",
  ghost: "bg-transparent",
};

const label: Record<ButtonVariant, string> = {
  primary: "text-ink-inverse",
  secondary: "text-brand-dark",
  ghost: "text-brand-dark",
};

export function Button({
  label: text,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  testID,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const isInactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      disabled={isInactive}
      onPress={onPress}
      className={`min-h-12 flex-row items-center justify-center rounded-md px-5 py-3 ${
        container[variant]
      } ${isInactive ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator testID={testID ? `${testID}-loading` : undefined} />
      ) : (
        <Text className={`font-medium text-base ${label[variant]}`}>
          {text}
        </Text>
      )}
    </Pressable>
  );
}
