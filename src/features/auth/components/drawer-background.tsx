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

/** Topographic lines, drawn as nested closed curves around two summits. */
const CONTOURS = [
  "M-20 60C20 20 90 10 150 40S290 60 320 110 280 190 200 200 60 190 10 150-50 100-20 60z",
  "M0 70C35 38 92 30 145 54S265 74 292 112 258 172 196 180 78 172 36 140-24 102 0 70z",
  "M24 80C52 58 98 52 140 70S238 88 262 116 236 156 190 162 96 156 62 132 0 100 24 80z",
  "M52 92C74 78 106 76 136 88S206 102 226 120 208 144 178 148 112 142 88 126 30 106 52 92z",
  "M84 104C100 96 120 96 138 104S182 114 196 124 184 136 166 138 126 134 110 126 66 112 84 104z",
  "M180 250C216 232 262 236 292 262S330 330 300 360 220 380 180 350 144 270 180 250z",
  "M196 262C224 250 258 254 280 274S308 322 286 346 226 360 198 338 168 278 196 262z",
  "M214 276C232 270 252 274 266 288S282 318 268 332 238 340 222 326 198 284 214 276z",
];
/** One S-shaped cubic from the upper node to the lower one (284 by 170 sheet). */
const ROUTE = [
  [44, 12],
  [200, 28],
  [14, 112],
  [236, 152],
] as const;
const ROUTE_PATH = `M${ROUTE[0].join(" ")}C${ROUTE[1].join(" ")} ${ROUTE[2].join(" ")} ${ROUTE[3].join(" ")}`;
const TRAVEL_MS = 5_200;

/**
 * The drawer's backdrop: contour lines over the whole panel and a dotted
 * route at the bottom, where a bright point travels between its two nodes.
 * It is decorative, so it ignores touches and stays out of the accessibility
 * tree. With reduced motion the point rests halfway along the route.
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
    const t = progress.get();
    const u = 1 - t;
    const [p0, p1, p2, p3] = ROUTE;
    const at = (axis: 0 | 1) =>
      u * u * u * p0[axis] +
      3 * u * u * t * p1[axis] +
      3 * u * t * t * p2[axis] +
      t * t * t * p3[axis];
    return { cx: at(0), cy: at(1) };
  });
  const halo = useAnimatedProps(() => {
    const t = progress.get();
    const u = 1 - t;
    const [p0, p1, p2, p3] = ROUTE;
    const at = (axis: 0 | 1) =>
      u * u * u * p0[axis] +
      3 * u * u * t * p1[axis] +
      3 * u * t * t * p2[axis] +
      t * t * t * p3[axis];
    return { cx: at(0), cy: at(1), opacity: Math.sin(t * Math.PI) };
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
      <View className="absolute inset-x-0 bottom-28" style={{ height: 170 }}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 284 170"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <Defs>
            <RadialGradient id="drawer-node-halo">
              <Stop offset="0" stopColor={palette.node} stopOpacity={0.45} />
              <Stop offset="1" stopColor={palette.node} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path
            testID="drawer-route"
            d={ROUTE_PATH}
            fill="none"
            stroke={palette.route}
            strokeOpacity={0.55}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray="1.5 7"
          />
          {[ROUTE[0], ROUTE[3]].map(([x, y]) => (
            <G key={`${x}-${y}`}>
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
