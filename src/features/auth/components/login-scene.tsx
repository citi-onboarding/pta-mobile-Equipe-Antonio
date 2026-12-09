import { useState } from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

import { useTokens } from "@/styles/tokens";

const SCENE_WIDTH = 390;
const SCENE_HEIGHT = 156;
/** Seconds the far and near buildings take to pass, as in the web scene. */
const FAR_LOOP_MS = 90_000;
const NEAR_LOOP_MS = 22_000;
const ROAD_LOOP_MS = 4_000;
const WHEEL_TURN_MS = 800;
const SWAY_MS = 1_400;
const PULSE_MS = 6_000;

const FILL = { position: "absolute", left: 0, top: 0, bottom: 0 } as const;
const DECORATIVE = {
  pointerEvents: "none",
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
} as const;

/**
 * The truck on its way through the city (citi-distrilux-design, the scene).
 * One clock drives every part, so pausing stops them together and resuming
 * continues from the same place. With reduced motion the scene stays still
 * and there is nothing to pause.
 */
export function LoginScene() {
  const palette = useTokens();
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(SCENE_WIDTH);
  const clock = useSharedValue(0);
  const scale = width / SCENE_WIDTH;

  const frame = useFrameCallback((info) => {
    clock.set(clock.get() + (info.timeSincePreviousFrame ?? 0));
  }, !reduceMotion);

  function toggle() {
    frame.setActive(paused);
    setPaused(!paused);
  }

  const far = useAnimatedStyle(() => ({
    transform: [{ translateX: -((clock.get() / FAR_LOOP_MS) % 1) * width }],
  }));
  const near = useAnimatedStyle(() => ({
    transform: [{ translateX: -((clock.get() / NEAR_LOOP_MS) % 1) * width }],
  }));
  const road = useAnimatedStyle(() => ({
    transform: [{ translateX: -((clock.get() / ROAD_LOOP_MS) % 1) * width }],
  }));
  const sway = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          -0.006 *
          SCENE_HEIGHT *
          scale *
          (0.5 - 0.5 * Math.cos((clock.get() / SWAY_MS) * 2 * Math.PI)),
      },
    ],
  }));
  const wheel = useAnimatedStyle(() => ({
    transform: [{ rotate: `${((clock.get() / WHEEL_TURN_MS) % 1) * 360}deg` }],
  }));
  const pulse = useAnimatedStyle(() => {
    const progress = (clock.get() / PULSE_MS) % 1;
    return {
      opacity: Math.sin(progress * Math.PI) * 0.9,
      transform: [{ translateX: progress * width }],
    };
  });

  const doubled = {
    ...FILL,
    width: width * 2,
  } as const;

  return (
    <View>
      {reduceMotion ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={paused ? "Retomar animação" : "Pausar animação"}
          onPress={toggle}
          className="mr-6 size-11 items-center justify-center self-end rounded-full border border-line-forte bg-surface"
        >
          <Svg width={16} height={16} viewBox="0 0 16 16">
            {paused ? (
              <Path d="M4 2.5v11l9-5.5z" fill={palette.inkMuted} />
            ) : (
              <Path
                d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z"
                fill={palette.inkMuted}
              />
            )}
          </Svg>
        </Pressable>
      )}
      <Animated.View
        testID="login-scene"
        {...DECORATIVE}
        entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}
        onLayout={(event: LayoutChangeEvent) =>
          setWidth(event.nativeEvent.layout.width || SCENE_WIDTH)
        }
        style={{ height: 160, width: "100%", overflow: "hidden" }}
        className="bg-surface-alt"
      >
        <Animated.View testID="scene-far" style={[doubled, far]}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${SCENE_WIDTH * 2} ${SCENE_HEIGHT}`}
            preserveAspectRatio="xMinYMid slice"
          >
            <Path d={BUILDINGS} fill={palette.line} />
            <Path
              d={BUILDINGS}
              fill={palette.line}
              transform={`translate(${SCENE_WIDTH} 0)`}
            />
          </Svg>
        </Animated.View>
        <Animated.View testID="scene-near" style={[doubled, near]}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${SCENE_WIDTH * 2} ${SCENE_HEIGHT}`}
            preserveAspectRatio="xMinYMid slice"
          >
            <Path
              d={BUILDINGS}
              fill={palette.line}
              opacity={0.6}
              transform="translate(60 14) scale(1 0.8)"
            />
            <Path
              d={BUILDINGS}
              fill={palette.line}
              opacity={0.6}
              transform={`translate(${SCENE_WIDTH + 60} 14) scale(1 0.8)`}
            />
          </Svg>
        </Animated.View>
        <Svg
          style={FILL}
          width="100%"
          height="100%"
          viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <Path d="M0 107h390v49H0z" fill={palette.surfaceAlt} />
        </Svg>
        <Animated.View testID="scene-road" style={[doubled, road]}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${SCENE_WIDTH * 2} ${SCENE_HEIGHT}`}
            preserveAspectRatio="xMinYMid slice"
          >
            <Path
              d={`M0 139h${SCENE_WIDTH * 2}`}
              stroke={palette.prata}
              strokeWidth={1.5}
            />
            <Path d={DASHES} stroke={palette.prata} strokeWidth={1.5} />
            <Path
              d={DASHES}
              stroke={palette.prata}
              strokeWidth={1.5}
              transform={`translate(${SCENE_WIDTH} 0)`}
            />
          </Svg>
        </Animated.View>
        <Animated.View
          style={[
            FILL,
            { width: 24 * scale, height: 4 * scale, top: 138 * scale },
            pulse,
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 24 4">
            <Rect width={24} height={4} rx={2} fill={palette.energia} />
          </Svg>
        </Animated.View>
        <Animated.View
          testID="scene-truck"
          style={[FILL, { width: "100%" }, sway]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
            preserveAspectRatio="xMidYMid slice"
          >
            <Defs>
              <LinearGradient id="login-light" x1="0" y1="0" x2="1" y2="0">
                <Stop
                  offset="0"
                  stopColor={palette.energia}
                  stopOpacity={0.65}
                />
                <Stop offset="1" stopColor={palette.energia} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path d="M244 115l108-9v21l-108-9z" fill="url(#login-light)" />
            <Rect
              x={113}
              y={89}
              width={98}
              height={31}
              rx={3}
              fill={palette.azul}
            />
            <Path d="M213 97h19l16 14v10h-35z" fill={palette.prataForte} />
            <Path d="M220 99h10l10 10h-20z" fill={palette.surfaceRaised} />
            <Path
              d="M165 92l-12 14h12l-6 11 17-16h-12z"
              fill={palette.onAzul}
            />
          </Svg>
        </Animated.View>
        {(
          [
            ["scene-wheel-rear", 134],
            ["scene-wheel-front", 226],
          ] as const
        ).map(([id, cx]) => (
          <Animated.View
            key={id}
            testID={id}
            style={[
              {
                position: "absolute",
                left: (cx - 7) * scale,
                top: 115 * scale,
                width: 14 * scale,
                height: 14 * scale,
              },
              wheel,
            ]}
          >
            <Svg width="100%" height="100%" viewBox="0 0 14 14">
              <Circle cx={7} cy={7} r={7} fill={palette.ink} />
              <Path
                d="M7 1.5v11M1.5 7h11"
                stroke={palette.prataForte}
                strokeWidth={1.2}
              />
              <Circle cx={7} cy={7} r={1.6} fill={palette.prata} />
            </Svg>
          </Animated.View>
        ))}
      </Animated.View>
    </View>
  );
}

const BUILDINGS =
  "M0 107V87h17V67h21v40h13V78h19V50h22v57h21V79h17V57h25v50h15V71h27v36h19V47h19v60h15V57h24v50h17V79h27v28h14V65h26v42h18V82h14v25z";
const DASHES = "M45 127h45m55 0h45m55 0h45m55 0h45";
