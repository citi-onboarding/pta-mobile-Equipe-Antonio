import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

import tokens from "@/styles/tokens";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Faint topographic lines behind the menu items, around one summit. */
const CONTOURS = [
  "M-20 60C20 20 90 10 150 40S290 60 320 110 280 190 200 200 60 190 10 150-50 100-20 60z",
  "M0 70C35 38 92 30 145 54S265 74 292 112 258 172 196 180 78 172 36 140-24 102 0 70z",
  "M24 80C52 58 98 52 140 70S238 88 262 116 236 156 190 162 96 156 62 132 0 100 24 80z",
  "M52 92C74 78 106 76 136 88S206 102 226 120 208 144 178 148 112 142 88 126 30 106 52 92z",
  "M84 104C100 96 120 96 138 104S182 114 196 124 184 136 166 138 126 134 110 126 66 112 84 104z",
];
type Point = readonly [number, number];
type Cubic = readonly [Point, Point, Point, Point];

/** Contours of the lower sheet (284 by 270), nested around one summit. */
const LOWER_CONTOURS = [
  "M20 130C20 70 76 22 140 24S262 64 262 130 214 240 140 244 20 192 20 130z",
  "M52 130C52 86 92 52 142 54S232 86 232 132 196 212 142 214 52 172 52 130z",
  "M86 132C86 106 110 86 142 88S198 108 198 134 176 182 142 184 86 158 86 132z",
];
/** The lower contours are flattened to this share of their height, then shifted. */
const FLATTEN = 0.6;
const LIFT = 52;
const flatten = ([x, y]: Point): Point => [x, y * FLATTEN + LIFT];

/**
 * Reads a closed contour written with absolute `M`, `C` and `S` commands into
 * its cubic legs. `S` mirrors the previous second control point.
 */
function toCubics(d: string): Cubic[] {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  const cubics: Cubic[] = [];
  let at = 0;
  let command = "";
  let pen: Point = [0, 0];
  let previous: Point = pen;
  const point = (): Point => [Number(tokens[at++]), Number(tokens[at++])];
  while (at < tokens.length) {
    const token = tokens[at] ?? "";
    if (/[A-Za-z]/.test(token)) {
      command = token;
      at += 1;
      continue;
    }
    if (command === "M") {
      pen = point();
      previous = pen;
      continue;
    }
    if (command !== "C" && command !== "S") {
      throw new Error(`Unsupported contour command: ${command}`);
    }
    const c1: Point =
      command === "S"
        ? [2 * pen[0] - previous[0], 2 * pen[1] - previous[1]]
        : point();
    const c2 = point();
    const end = point();
    cubics.push([pen, c1, c2, end]);
    previous = c2;
    pen = end;
  }
  return cubics;
}

/**
 * One orbit per lower contour, in the flattened frame the contours are drawn
 * in. An affine flattening keeps a cubic a cubic, so a light that follows
 * these legs stays on its line. Every contour starts on its left side and
 * runs through the top, the right and the bottom, so the same share of the
 * turn puts the three lights side by side.
 */
export const DRAWER_ORBITS: readonly (readonly Cubic[])[] = LOWER_CONTOURS.map(
  (d) =>
    toCubics(d).map(([p0, p1, p2, p3]): Cubic => [
      flatten(p0),
      flatten(p1),
      flatten(p2),
      flatten(p3),
    ]),
);
/** One full turn, the same for every light. */
const ORBIT_MS = 12_000;
/** With reduced motion the lights rest at the top of their contours. */
const RESTING_TURN = 0.25;

/** Point of a cubic Bezier at `t` in [0, 1]. */
function cubicAt([p0, p1, p2, p3]: Cubic, t: number) {
  "worklet";
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return {
    x: w[0] * p0[0] + w[1] * p1[0] + w[2] * p2[0] + w[3] * p3[0],
    y: w[0] * p0[1] + w[1] * p1[1] + w[2] * p2[1] + w[3] * p3[1],
  };
}

/** Point of an orbit at `t` in [0, 1), an equal share of the turn per leg. */
export function orbitAt(orbit: readonly Cubic[], t: number) {
  "worklet";
  const scaled = (((t % 1) + 1) % 1) * orbit.length;
  const leg = Math.min(Math.floor(scaled), orbit.length - 1);
  return cubicAt(orbit[leg] as Cubic, scaled - leg);
}

/** A light and its halo travelling round one orbit. */
function OrbitLight({
  orbit,
  index,
  progress,
  color,
}: {
  orbit: readonly Cubic[];
  index: number;
  progress: SharedValue<number>;
  color: string;
}) {
  const light = useAnimatedProps(() => {
    const { x, y } = orbitAt(orbit, progress.get());
    return { cx: x, cy: y };
  });
  return (
    <G testID={`drawer-light-${index}`}>
      <AnimatedCircle
        r={14}
        fill="url(#drawer-node-halo)"
        animatedProps={light}
      />
      <AnimatedCircle r={4} fill={color} animatedProps={light} />
    </G>
  );
}

/**
 * The drawer's backdrop: contour lines over the whole panel and, lower down,
 * three nested contours with one light each. The three lights go round their
 * own contour together, in step, like bodies in orbit.
 * It is decorative, so it ignores touches and stays out of the accessibility
 * tree. With reduced motion the lights rest at the top of their contours.
 */
export function DrawerBackground({ scheme }: { scheme: "light" | "dark" }) {
  const palette = tokens.managerShell[scheme];
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(RESTING_TURN);

  useEffect(() => {
    if (reduceMotion) {
      progress.set(RESTING_TURN);
      return;
    }
    progress.set(0);
    progress.set(
      withRepeat(
        withTiming(1, { duration: ORBIT_MS, easing: Easing.linear }),
        -1,
        false,
      ),
    );
  }, [reduceMotion, progress]);

  return (
    <View
      testID="drawer-background"
      pointerEvents="none"
      className="absolute inset-0"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 284 400"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <G testID="drawer-contours">
          {CONTOURS.map((d) => (
            <Path
              key={d}
              d={d}
              fill="none"
              stroke={palette.contour}
              strokeOpacity={scheme === "dark" ? 0.12 : 0.1}
              strokeWidth={1}
            />
          ))}
        </G>
      </Svg>
      <View className="absolute inset-x-0" style={{ bottom: 40, height: 270 }}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 284 270"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <Defs>
            <RadialGradient id="drawer-node-halo">
              <Stop offset="0" stopColor={palette.node} stopOpacity={0.45} />
              <Stop offset="1" stopColor={palette.node} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <G
            testID="drawer-node-curves"
            transform={`translate(0 ${LIFT}) scale(1 ${FLATTEN})`}
          >
            {LOWER_CONTOURS.map((d) => (
              <Path
                key={d}
                d={d}
                fill="none"
                stroke={palette.contour}
                strokeOpacity={scheme === "dark" ? 0.3 : 0.25}
                strokeWidth={1.5}
              />
            ))}
          </G>
          {DRAWER_ORBITS.map((orbit, index) => (
            <OrbitLight
              key={LOWER_CONTOURS[index]}
              orbit={orbit}
              index={index}
              progress={progress}
              color={palette.node}
            />
          ))}
        </Svg>
      </View>
    </View>
  );
}
