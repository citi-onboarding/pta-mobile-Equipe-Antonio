import { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Pressable,
  Text,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useTokens } from "@/styles/tokens";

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

const container: Record<ButtonVariant, string> = {
  primary: "bg-azul active:bg-azul-hover",
  secondary: "bg-transparent border border-line-forte active:bg-surface-alt",
  ghost: "bg-transparent",
};

const label: Record<ButtonVariant, string> = {
  primary: "text-on-azul",
  secondary: "text-ink",
  ghost: "text-azul",
};

const pressTiming = { duration: 150, easing: Easing.out(Easing.cubic) };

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
  const { onAzul, azul } = useTokens();
  const reduceMotion = useRef(true);
  const scale = useSharedValue(1);
  const motionStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  useEffect(() => {
    let mounted = true;
    let preferenceChanged = false;
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        preferenceChanged = true;
        reduceMotion.current = enabled;
        if (enabled) scale.set(1);
      },
    );

    void AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => true)
      .then((enabled) => {
        if (mounted && !preferenceChanged) reduceMotion.current = enabled;
      });

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, [scale]);

  useEffect(() => {
    if (isInactive) scale.set(1);
  }, [isInactive, scale]);

  function setPressed(pressed: boolean) {
    if (isInactive || reduceMotion.current) return;
    scale.set(withTiming(pressed ? 0.96 : 1, pressTiming));
  }

  return (
    <Animated.View
      style={motionStyle}
      testID={testID ? `${testID}-motion` : undefined}
    >
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: isInactive, busy: loading }}
        disabled={isInactive}
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        className={`min-h-12 flex-row items-center justify-center rounded-md px-5 py-3 ${
          container[variant]
        } ${isInactive ? "opacity-50" : ""}`}
      >
        {loading ? (
          <ActivityIndicator
            testID={testID ? `${testID}-loading` : undefined}
            color={variant === "primary" ? onAzul : azul}
          />
        ) : (
          <Text
            className={`font-display text-base leading-5 ${label[variant]}`}
          >
            {text}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
