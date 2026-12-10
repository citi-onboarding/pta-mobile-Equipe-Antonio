import { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import tokens, { useTokens } from "@/styles/tokens";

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

const variants = {
  primary: {
    container: "bg-azul active:bg-azul-hover",
    label: "text-on-azul",
  },
  secondary: {
    container: "bg-transparent border border-line-forte active:bg-surface-alt",
    label: "text-ink",
  },
  ghost: { container: "bg-transparent", label: "text-azul" },
} satisfies Record<ButtonVariant, { container: string; label: string }>;

const pressTiming = { duration: 150, easing: Easing.out(Easing.cubic) };
const ringTiming = { duration: 150, easing: Easing.out(Easing.ease) };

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
  const { container, label } = variants[variant];
  const { onAzul, azul, ink } = useTokens();
  const ringColor =
    variant === "primary" ? onAzul : variant === "ghost" ? azul : ink;
  const reduceMotion = useRef(true);
  const scale = useSharedValue(1);
  const ring = useSharedValue(0);
  const ringStyle = useAnimatedStyle(() => ({ opacity: ring.get() }));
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
        if (enabled) {
          scale.set(1);
          ring.set(0);
        }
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
  }, [scale, ring]);

  useEffect(() => {
    if (isInactive) {
      scale.set(1);
      ring.set(0);
    }
  }, [isInactive, scale, ring]);

  function setPressed(pressed: boolean) {
    if (isInactive || reduceMotion.current) return;
    scale.set(withTiming(pressed ? 0.96 : 1, pressTiming));
    ring.set(withTiming(pressed ? 1 : 0, ringTiming));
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
        className={`min-h-12 flex-row items-center justify-center rounded-md px-5 py-3 ${container} ${
          isInactive ? "opacity-50" : ""
        }`}
      >
        <Animated.View
          testID={testID ? `${testID}-ring` : undefined}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            StyleSheet.absoluteFill,
            {
              borderColor: ringColor,
              borderWidth: 2,
              borderRadius: parseInt(tokens.radius.md, 10),
            },
            ringStyle,
          ]}
        />
        {loading ? (
          <ActivityIndicator
            testID={testID ? `${testID}-loading` : undefined}
            color={variant === "primary" ? onAzul : azul}
          />
        ) : (
          <Text className={`font-display text-base leading-5 ${label}`}>
            {text}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
