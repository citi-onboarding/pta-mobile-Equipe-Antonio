import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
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
/**
 * Route nodes. Each one is an anchor point written in the path of a different
 * lower contour (`contour` indexes LOWER_CONTOURS), so every node touches its
 * own line.
 */
/** The lower contours are flattened to this share of their height, then shifted. */
const FLATTEN = 0.6;
const LIFT = 52;
const flatten = ([x, y]: Point): Point => [x, y * FLATTEN + LIFT];
const DRAWER_NODES: readonly { contour: number; point: Point }[] = [
  { contour: 0, point: flatten([20, 130]) },
  { contour: 1, point: flatten([142, 54]) },
  { contour: 2, point: flatten([198, 134]) },
];
const [NODE_A, NODE_B, NODE_C] = DRAWER_NODES.map((node) => node.point);
/**
 * Two cubics leading from one contour to the next, inside the sheet. An affine
 * flattening keeps a cubic a cubic, so the nodes stay on their contours.
 */
const ROUTE: readonly [Cubic, Cubic] = [
  [NODE_A, flatten([24, 84]), flatten([86, 50]), NODE_B],
  [NODE_B, flatten([186, 58]), flatten([206, 100]), NODE_C],
];
const ROUTE_PATH = `M${NODE_A.join(" ")}${ROUTE.map(
  ([, c1, c2, end]) => `C${c1.join(" ")} ${c2.join(" ")} ${end.join(" ")}`,
).join("")}`;
const TRAVEL_MS = 6_400;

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

/** Point along the whole route at `t` in [0, 1], half of it per cubic. */
function routeAt(t: number) {
  "worklet";
  const leg = t < 0.5 ? 0 : 1;
  return cubicAt(ROUTE[leg], leg === 0 ? t * 2 : t * 2 - 1);
}

/**
 * The drawer's backdrop: contour lines over the whole panel and a dotted
 * route whose three nodes sit on three different contours; the route runs
 * from one contour to the next while a bright point travels along it.
 * It is decorative, so it ignores touches and stays out of the accessibility
 * tree. With reduced motion the point rests on the middle node.
 */
export function DrawerBackground({ scheme }: { scheme: "light" | "dark" }) {
  const palette = tokens.managerShell[scheme];
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) {
      progress.set(0.5);
      return;
    }
    progress.set(0);
    progress.set(
      withRepeat(
        withTiming(1, { duration: TRAVEL_MS, easing: Easing.linear }),
        -1,
        false,
      ),
    );
  }, [reduceMotion, progress]);

  const traveler = useAnimatedProps(() => {
    const { x, y } = routeAt(progress.get());
    return { cx: x, cy: y };
  });
  const halo = useAnimatedProps(() => {
    const t = progress.get();
    const { x, y } = routeAt(t);
    return { cx: x, cy: y, opacity: Math.sin(t * Math.PI) };
  });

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
          <Path
            testID="drawer-route"
            d={ROUTE_PATH}
            fill="none"
            stroke={palette.route}
            strokeOpacity={0.5}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray="1.5 7"
          />
          {DRAWER_NODES.map(({ contour, point: [x, y] }) => (
            <G key={contour} testID={`drawer-node-${contour}`}>
              <Circle cx={x} cy={y} r={14} fill="url(#drawer-node-halo)" />
              <Circle cx={x} cy={y} r={4} fill={palette.node} />
            </G>
          ))}
          <AnimatedCircle
            r={12}
            fill="url(#drawer-node-halo)"
            animatedProps={halo}
          />
          <AnimatedCircle
            testID="drawer-traveler"
            r={3}
            fill={palette.node}
            animatedProps={traveler}
          />
        </Svg>
      </View>
    </View>
  );
}
