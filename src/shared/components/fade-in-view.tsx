import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";

import tokens from "@/styles/tokens";

/**
 * Fades its content in on mount, as the web's `portal-enter` does: opacity
 * only, so nothing shifts under the reader's finger. With reduced motion the
 * content simply appears.
 */
export function FadeInView({
  children,
  testID,
  className,
  style,
  duration = tokens.motion.enter,
}: {
  children: ReactNode;
  testID?: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
  duration?: number;
}) {
  return (
    <Animated.View
      testID={testID}
      className={className}
      style={style}
      entering={FadeIn.duration(duration).reduceMotion(ReduceMotion.System)}
    >
      {children}
    </Animated.View>
  );
}
