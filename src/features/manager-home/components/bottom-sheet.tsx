import { type ReactNode, useEffect, useRef } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components";
import tokens from "@/styles/tokens";

import { ThemedModal } from "./themed-modal";

/** The web window's easing: quick out of its card, soft into place. */
const WINDOW_EASING = Easing.bezier(0.2, 0.8, 0.2, 1);

/**
 * A titled sheet over the bottom of the screen, closed by "Fechar". It grows
 * up from the bottom edge and shrinks back before it reports the close, as
 * the web's window does from its card. With reduced motion it just appears.
 */
export function BottomSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { bottom } = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(reduceMotion ? 1 : 0);
  const closing = useRef(false);

  useEffect(() => {
    shown.set(
      withTiming(1, { duration: tokens.motion.window, easing: WINDOW_EASING }),
    );
  }, [shown]);

  function close() {
    if (closing.current) return;
    closing.current = true;
    if (reduceMotion) {
      onClose();
      return;
    }
    shown.set(
      withTiming(
        0,
        { duration: tokens.motion.window, easing: WINDOW_EASING },
        (finished) => {
          if (finished) runOnJS(onClose)();
        },
      ),
    );
  }

  const window = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [
      { translateY: 48 * (1 - shown.get()) },
      { scale: 0.92 + 0.08 * shown.get() },
    ],
  }));

  return (
    <ThemedModal onClose={close} className="flex-1 justify-end">
      {/* The motion lives on this view and the look on the one inside it: a
          className is not styled on an animated view. */}
      <Animated.View
        testID="sheet-window"
        style={[{ transformOrigin: "50% 100%", maxHeight: "70%" }, window]}
      >
        <View
          testID="sheet-surface"
          accessibilityViewIsModal
          className="gap-3 rounded-t-lg bg-surface-raised px-4 pt-3"
          style={{ paddingBottom: bottom + 24 }}
        >
          <View className="h-1 w-10 self-center rounded-full bg-line-forte" />
          <Text
            accessibilityRole="header"
            className="font-display text-xl text-ink"
          >
            {title}
          </Text>
          {children}
          <Button variant="secondary" label="Fechar" onPress={close} />
        </View>
      </Animated.View>
    </ThemedModal>
  );
}
