import { type ReactNode, useEffect } from "react";
import { View, type ViewProps } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import tokens from "@/styles/tokens";

/**
 * Draws a bar from its left edge, as the web's `bar-grow` does. Only the
 * drawing scales, so nothing around it moves; with reduced motion the bar is
 * simply there.
 */
export function GrowBar({
  children,
  className,
  style,
  ...rest
}: ViewProps & { children?: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) {
      progress.value = 1;
      return;
    }
    progress.value = withTiming(1, {
      duration: tokens.motion.bar,
      easing: Easing.out(Easing.ease),
    });
  }, [progress, reduced]);

  const grow = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));

  return (
    <Animated.View
      {...rest}
      style={[style, { transformOrigin: "left center" }, grow]}
    >
      {/* The look sits on a plain view: an animated view takes no className. */}
      <View className={className}>{children}</View>
    </Animated.View>
  );
}
