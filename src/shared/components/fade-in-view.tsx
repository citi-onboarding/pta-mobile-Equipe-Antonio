import type { ReactNode } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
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
      style={style}
      entering={FadeIn.duration(duration).reduceMotion(ReduceMotion.System)}
    >
      {/* The look sits on a plain view: an animated view takes no className. */}
      <View className={className}>{children}</View>
    </Animated.View>
  );
}
