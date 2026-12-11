import { useEffect } from "react";
import { Platform, Text, View } from "react-native";
import Animated, {
  type SharedValue,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import artwork from "@/styles/brand/logo-paths.json";
import { useTokens } from "@/styles/tokens";

import { INTRO_MS, LOCKUP_IN, NAME_IN, part } from "./login-intro";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const [, , VIEW_WIDTH, VIEW_HEIGHT] = artwork.viewBoxSemTagline;
const WORD_LEFT = 80.4;
const WORD_RIGHT = 288.6;
/** The name alone sits in the middle of the lockup; this is how far the full lockup moves it. */
const WORD_OFFSET = 145.5 - (WORD_LEFT + WORD_RIGHT) / 2;
/**
 * The artwork tops the name with the mark and leaves the tagline under it.
 * Without the tagline the name would ride high, so it drops to the middle
 * line of the mark (mark y 8 to 56, name y 8.48 to 36).
 */
const WORD_DROP = (8 + 56) / 2 - (8.48 + 36) / 2;
const SHINE_EVERY_MS = 5_000;
const SHINE_RUN_MS = 1_100;

const LAYER = { position: "absolute", left: 0, top: 0 } as const;

/**
 * The sign-in logo: the name appears first with a glow, the mark and the
 * speed lines then join it while the whole lockup settles in the center, and
 * a shine runs across the name every five seconds. With reduced motion the
 * lockup is simply there.
 */
export function LoginLogo({
  width,
  progress,
}: {
  width: number;
  progress: SharedValue<number>;
}) {
  const { azul, ink, prataForte, energia, onAzul } = useTokens();
  const reduceMotion = useReducedMotion();
  const scale = width / VIEW_WIDTH;
  const height = VIEW_HEIGHT * scale;
  const { parts } = artwork;
  const shine = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    shine.set(
      withDelay(
        INTRO_MS * LOCKUP_IN[1] + 400,
        withRepeat(
          withSequence(
            withTiming(1, { duration: SHINE_RUN_MS, easing: Easing.linear }),
            withTiming(1, { duration: SHINE_EVERY_MS - SHINE_RUN_MS }),
            withTiming(0, { duration: 0 }),
          ),
          -1,
        ),
      ),
    );
  }, [reduceMotion, shine]);

  const word = useAnimatedStyle(() => ({
    opacity: part(progress.get(), NAME_IN),
    transform: [
      {
        translateX: WORD_OFFSET * scale * (1 - part(progress.get(), LOCKUP_IN)),
      },
      { translateY: WORD_DROP * scale },
    ],
  }));
  const mark = useAnimatedStyle(() => ({
    opacity: part(progress.get(), LOCKUP_IN),
    transform: [
      { translateX: -12 * scale * (1 - part(progress.get(), LOCKUP_IN)) },
    ],
  }));
  const glow = useAnimatedStyle(() => {
    const appear = part(progress.get(), NAME_IN);
    const settle = part(progress.get(), LOCKUP_IN);
    return { opacity: appear * (1 - 0.6 * settle) };
  });
  const band = useAnimatedProps(() => ({
    x: WORD_LEFT - 60 + (WORD_RIGHT - WORD_LEFT + 120) * shine.get(),
  }));

  const accessibility =
    Platform.OS === "web"
      ? { role: "img" as const, "aria-label": "DistriLux" }
      : {
          accessible: true,
          accessibilityRole: "image" as const,
          accessibilityLabel: "DistriLux",
        };

  return (
    <View {...accessibility} style={{ width, height }}>
      <Animated.View
        testID="login-glow"
        pointerEvents="none"
        style={[
          LAYER,
          {
            left: -0.2 * width,
            top: -height,
            width: 1.4 * width,
            height: 3 * height,
          },
          glow,
        ]}
      >
        <Svg
          width={1.4 * width}
          height={3 * height}
          viewBox={`${-0.2 * VIEW_WIDTH} ${-VIEW_HEIGHT} ${1.4 * VIEW_WIDTH} ${3 * VIEW_HEIGHT}`}
        >
          <Defs>
            <RadialGradient id="login-glow" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor={energia} stopOpacity={0.55} />
              <Stop offset="1" stopColor={energia} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse
            cx={VIEW_WIDTH / 2}
            cy={VIEW_HEIGHT / 2}
            rx={VIEW_WIDTH * 0.62}
            ry={VIEW_HEIGHT * 0.95}
            fill="url(#login-glow)"
          />
        </Svg>
      </Animated.View>
      <Animated.View
        testID="login-mark"
        pointerEvents="none"
        style={[LAYER, { width, height }, mark]}
      >
        <Svg
          width={width}
          height={height}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        >
          <G fill={prataForte}>
            {parts.linhas.rects.map(([x, y, w, h, r]) => (
              <Rect key={y} x={x} y={y} width={w} height={h} rx={r} />
            ))}
          </G>
          <Path d={parts.simbolo.d} fill={azul} fillRule="evenodd" />
        </Svg>
      </Animated.View>
      <Animated.View
        testID="login-word"
        pointerEvents="none"
        style={[LAYER, { width, height }, word]}
      >
        <Svg
          width={width}
          height={height}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        >
          <Defs>
            <ClipPath id="login-word-clip">
              <Path d={parts.distri.d} />
              <Path d={parts.lux.d} />
            </ClipPath>
            <LinearGradient id="login-shine-band" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={onAzul} stopOpacity={0} />
              <Stop offset="0.5" stopColor={onAzul} stopOpacity={0.85} />
              <Stop offset="1" stopColor={onAzul} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={parts.distri.d} fill={ink} />
          <Path d={parts.lux.d} fill={azul} />
          <G clipPath="url(#login-word-clip)">
            {reduceMotion ? null : (
              <AnimatedRect
                testID="login-shine"
                y={0}
                width={44}
                height={VIEW_HEIGHT}
                fill="url(#login-shine-band)"
                animatedProps={band}
              />
            )}
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}

export function LoginHeader({ progress }: { progress: SharedValue<number> }) {
  const tagline = useAnimatedStyle(() => ({
    opacity: part(progress.get(), LOCKUP_IN),
  }));
  return (
    <View className="items-center gap-1">
      <LoginLogo width={236} progress={progress} />
      <Animated.View style={tagline}>
        <Text className="font-display-semibold text-xs uppercase tracking-widest text-ink-muted">
          Comercial · Gerência
        </Text>
      </Animated.View>
    </View>
  );
}
