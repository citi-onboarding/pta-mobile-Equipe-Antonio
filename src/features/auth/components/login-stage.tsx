import { type ReactNode, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** The opening takes about four seconds, split into the parts below. */
const INTRO_MS = 4_200;
const ZOOM = 2.4;
/** Fractions of the opening: the logo appears, the camera pulls back, the logo rises, the form shows. */
const LOGO_IN = [0.04, 0.2] as const;
const PULL_BACK = [0.2, 0.68] as const;
const LOGO_RISE = [0.6, 0.82] as const;
const FORM_IN = [0.8, 1] as const;

function part(progress: number, [from, to]: readonly [number, number]) {
  "worklet";
  const t = Math.min(1, Math.max(0, (progress - from) / (to - from)));
  return 1 - Math.pow(1 - t, 3);
}

/**
 * The sign-in page: the form on the dark page itself, with the city scene
 * across the foot of it. It opens with the camera close on the road and the
 * logo at the center, pulls back to the city, lifts the logo to its place and
 * then shows the form. Other session screens keep the panel in `AuthFrame`.
 */
export function LoginStage({
  header,
  children,
  scene,
}: {
  header: ReactNode;
  children: ReactNode;
  scene: ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const intro = useSharedValue(reduceMotion ? 1 : 0);
  const [playing, setPlaying] = useState(!reduceMotion);
  const [headerBox, setHeaderBox] = useState({ y: 0, height: 0 });

  useEffect(() => {
    if (reduceMotion) return;
    intro.set(
      withTiming(
        1,
        { duration: INTRO_MS, easing: Easing.linear },
        (finished) => {
          if (finished) runOnJS(setPlaying)(false);
        },
      ),
    );
    return () => cancelAnimation(intro);
  }, [intro, reduceMotion]);

  function skip() {
    cancelAnimation(intro);
    intro.set(1);
    setPlaying(false);
  }

  const lift = screenHeight / 2 - (headerBox.y + headerBox.height / 2);
  const camera = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + (ZOOM - 1) * (1 - part(intro.get(), PULL_BACK)) }],
  }));
  const logo = useAnimatedStyle(() => {
    const rise = part(intro.get(), LOGO_RISE);
    return {
      opacity: part(intro.get(), LOGO_IN),
      transform: [
        { translateY: lift * (1 - rise) },
        { scale: 1 + 0.2 * (1 - rise) },
      ],
    };
  });
  const form = useAnimatedStyle(() => ({
    opacity: part(intro.get(), FORM_IN),
  }));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-surface"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow"
      >
        <View
          className="w-full max-w-md grow gap-4 self-center px-6"
          style={{ paddingTop: top + 32, paddingBottom: 24, zIndex: 2 }}
        >
          <Animated.View
            testID="login-logo"
            style={logo}
            onLayout={(event) => setHeaderBox(event.nativeEvent.layout)}
          >
            {header}
          </Animated.View>
          <Animated.View testID="login-form" className="gap-4" style={form}>
            {children}
          </Animated.View>
        </View>
        <Animated.View
          testID="login-camera"
          style={[
            { paddingBottom: bottom, transformOrigin: "50% 100%" },
            camera,
          ]}
        >
          {scene}
        </Animated.View>
      </ScrollView>
      {playing ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pular abertura"
          onPress={skip}
          className="absolute right-4 min-h-11 justify-center px-3"
          style={{ top: top + 8, zIndex: 3 }}
        >
          <Text className="font-display-semibold text-sm text-ink-muted">
            Pular abertura
          </Text>
        </Pressable>
      ) : null}
    </KeyboardAvoidingView>
  );
}
