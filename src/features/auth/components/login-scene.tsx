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
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

import { useSceneTokens, useTokens } from "@/styles/tokens";

import {
  BUILDINGS,
  box,
  CITY_TILE,
  DISTANT_CITY,
  GROUND,
  LANE_TILE,
  PANES,
  SCENE_HEIGHT as ART_HEIGHT,
  WAREHOUSES,
  warehouseParts,
  WINDOWS,
} from "./city-art";

const SCENE_WIDTH = 390;
/** The truck is drawn on a 390 by 216 sheet, and the city at half its size. */
const SHEET_HEIGHT = 216;
const CITY_SCALE = 0.5;
/** Milliseconds each layer takes to pass one tile of its drawing. */
const SKYLINE_LOOP_MS = 150_000;
const CITY_LOOP_MS = 60_000;
const LANE_LOOP_MS = 1_200;
const WHEEL_TURN_MS = 800;
const SWAY_MS = 1_400;
const PULSE_MS = 6_000;
/** How far the truck sits below the top of its sheet, to stand on the lane. */
const TRUCK_DROP = 63;
const LANE_COPIES = 12;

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
  const colors = useSceneTokens();
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(SCENE_WIDTH);
  const clock = useSharedValue(0);
  const scale = width / SCENE_WIDTH;
  const unit = CITY_SCALE * scale;
  const height = ART_HEIGHT * unit;
  const cityPx = CITY_TILE * unit;
  const lanePx = LANE_TILE * unit;

  const frame = useFrameCallback((info) => {
    clock.set(clock.get() + (info.timeSincePreviousFrame ?? 0));
  }, !reduceMotion);

  function toggle() {
    frame.setActive(paused);
    setPaused(!paused);
  }

  const far = useAnimatedStyle(() => ({
    transform: [
      { translateX: -((clock.get() / SKYLINE_LOOP_MS) % 1) * cityPx },
    ],
  }));
  const near = useAnimatedStyle(() => ({
    transform: [{ translateX: -((clock.get() / CITY_LOOP_MS) % 1) * cityPx }],
  }));
  const lanes = useAnimatedStyle(() => ({
    transform: [{ translateX: -((clock.get() / LANE_LOOP_MS) % 1) * lanePx }],
  }));
  const sway = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          -1.2 *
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

  const fill = (name: string) => `url(#scene-${name})`;
  const tiles = [0, 1];
  const layerSize = { ...FILL, width: cityPx * 2, height } as const;
  const layerBox = `0 0 ${CITY_TILE * 2} ${ART_HEIGHT}`;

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
        style={{ height, width: "100%", overflow: "hidden" }}
        className="bg-surface"
      >
        <Animated.View testID="scene-far" style={[layerSize, far]}>
          <Svg width={cityPx * 2} height={height} viewBox={layerBox}>
            <Defs>
              <LinearGradient
                id="scene-distance"
                gradientUnits="userSpaceOnUse"
                x1={0}
                x2={0}
                y1={70}
                y2={GROUND}
              >
                <Stop offset={0} stopColor={colors.far} />
                <Stop offset={1} stopColor={colors.mist} />
              </LinearGradient>
            </Defs>
            {tiles.map((copy) => (
              <Path
                key={copy}
                d={DISTANT_CITY}
                fill={fill("distance")}
                transform={`translate(${copy * CITY_TILE} 0)`}
              />
            ))}
          </Svg>
        </Animated.View>
        <Animated.View testID="scene-near" style={[layerSize, near]}>
          <Svg width={cityPx * 2} height={height} viewBox={layerBox}>
            <Defs>
              <LinearGradient id="scene-wall" x1={0} x2={0} y1={0} y2={1}>
                <Stop offset={0} stopColor={colors.wall} />
                <Stop offset={0.6} stopColor={colors.wallMid} />
                <Stop offset={1} stopColor={colors.wallBase} />
              </LinearGradient>
              <LinearGradient id="scene-glass" x1={0} x2={1} y1={0} y2={0}>
                <Stop offset={0} stopColor={colors.glass} />
                <Stop offset={0.5} stopColor={colors.wall} />
                <Stop offset={1} stopColor={colors.horizon} />
              </LinearGradient>
              <LinearGradient id="scene-dusk" x1={0} x2={0} y1={0} y2={1}>
                <Stop offset={0} stopColor={colors.dusk} stopOpacity={0} />
                <Stop offset={1} stopColor={colors.dusk} stopOpacity={0.8} />
              </LinearGradient>
              <LinearGradient id="scene-side" x1={0} x2={0} y1={0} y2={1}>
                <Stop offset={0} stopColor={colors.side} />
                <Stop offset={1} stopColor={colors.asphalt} />
              </LinearGradient>
              <LinearGradient
                id="scene-warehouse"
                gradientUnits="userSpaceOnUse"
                x1={0}
                x2={0}
                y1={265}
                y2={GROUND}
              >
                <Stop offset={0} stopColor={colors.warehouseTop} />
                <Stop offset={1} stopColor={colors.warehouseBottom} />
              </LinearGradient>
            </Defs>
            {tiles.map((copy) => (
              <G key={copy} transform={`translate(${copy * CITY_TILE} 0)`}>
                {BUILDINGS.map((building) => (
                  <Tower
                    key={building.x}
                    building={building}
                    fill={fill}
                    colors={colors}
                  />
                ))}
                <Path
                  testID={copy === 0 ? "city-glass" : undefined}
                  d={PANES.columns}
                  stroke={colors.far}
                  strokeWidth={0.9}
                  opacity={0.5}
                />
                <Path
                  d={PANES.floors}
                  stroke={colors.far}
                  strokeWidth={1.5}
                  opacity={0.7}
                />
                <G testID={copy === 0 ? "city-windows" : undefined}>
                  <Path d={WINDOWS.off} fill={colors.metal} opacity={0.16} />
                  <Path
                    d={WINDOWS.pale}
                    fill={colors.windowLight}
                    opacity={0.4}
                  />
                  <Path
                    d={WINDOWS.bright}
                    fill={colors.windowLight}
                    opacity={0.64}
                  />
                  <Path
                    d={WINDOWS.warm}
                    fill={colors.windowWarm}
                    opacity={0.58}
                  />
                </G>
                <G testID={copy === 0 ? "city-warehouse" : undefined}>
                  {WAREHOUSES.map(({ x, width: w }) => (
                    <Warehouse
                      key={x}
                      x={x}
                      width={w}
                      fill={fill("warehouse")}
                      colors={colors}
                    />
                  ))}
                </G>
              </G>
            ))}
          </Svg>
        </Animated.View>
        <Svg
          style={FILL}
          width="100%"
          height="100%"
          viewBox={`0 0 ${SCENE_WIDTH} ${SHEET_HEIGHT}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <Defs>
            <LinearGradient id="scene-asphalt" x1={0} x2={0} y1={0} y2={1}>
              <Stop offset={0} stopColor={colors.horizon} />
              <Stop offset={0.22} stopColor={colors.asphalt} />
              <Stop offset={1} stopColor={colors.asphalt} />
            </LinearGradient>
            <LinearGradient id="scene-sky" x1={0} x2={0} y1={0} y2={1}>
              <Stop offset={0} stopColor={palette.surface} stopOpacity={1} />
              <Stop offset={1} stopColor={palette.surface} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect
            y={GROUND * CITY_SCALE}
            width={SCENE_WIDTH}
            height={SHEET_HEIGHT - GROUND * CITY_SCALE}
            fill={fill("asphalt")}
          />
          <Rect width={SCENE_WIDTH} height={64} fill={fill("sky")} />
        </Svg>
        <Animated.View
          testID="scene-lanes"
          style={[
            FILL,
            { width: lanePx * LANE_COPIES, height, left: -0 },
            lanes,
          ]}
        >
          <Svg
            width={lanePx * LANE_COPIES}
            height={height}
            viewBox={`0 0 ${LANE_TILE * LANE_COPIES} ${ART_HEIGHT}`}
          >
            {Array.from({ length: LANE_COPIES }, (_, copy) => (
              <Rect
                key={copy}
                x={34 + copy * LANE_TILE}
                y={387}
                width={62}
                height={6}
                rx={3}
                fill={colors.laneMark}
                opacity={0.8}
              />
            ))}
          </Svg>
        </Animated.View>
        <Animated.View
          testID="scene-road"
          style={[
            FILL,
            {
              width: 24 * scale,
              height: 4 * scale,
              top: (GROUND + 10) * unit,
            },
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
            viewBox={`0 0 ${SCENE_WIDTH} ${SHEET_HEIGHT}`}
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
            <G transform={`translate(0 ${TRUCK_DROP})`}>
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
            </G>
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
                top: (115 + TRUCK_DROP) * scale,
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

type SceneColors = ReturnType<typeof useSceneTokens>;

/** One building: its side, mast or roof blocks, facade, and the shine on glass. */
function Tower({
  building: { x, width, top, facade, side, penthouse, antenna },
  fill,
  colors,
}: {
  building: (typeof BUILDINGS)[number];
  fill: (name: string) => string;
  colors: SceneColors;
}) {
  const height = GROUND - top;
  const roof = top - (penthouse?.height ?? 0);
  const mast = x + (antenna?.x ?? 0);
  return (
    <G>
      <Rect
        x={x + width}
        y={top + 8}
        width={side}
        height={height - 8}
        fill={fill("side")}
      />
      {antenna ? (
        <>
          <Path
            d={`M${mast} ${roof}v${-antenna.height}`}
            stroke={colors.metal}
            strokeWidth={1.8}
          />
          <Circle
            cx={mast}
            cy={roof - antenna.height}
            r={4.6}
            fill={colors.signal}
            opacity={0.25}
          />
          <Circle
            cx={mast}
            cy={roof - antenna.height}
            r={2.7}
            fill={colors.signal}
          />
        </>
      ) : (
        <Path
          d={
            box(x + width * 0.11, top - 7, 19, 7) +
            box(x + width * 0.72, top - 4, 14, 4)
          }
          fill={colors.side}
        />
      )}
      {penthouse ? (
        <>
          <Rect
            x={x + penthouse.x}
            y={roof}
            width={penthouse.width}
            height={penthouse.height}
            fill={fill("wall")}
          />
          <Path
            d={box(x + penthouse.x, roof, penthouse.width, 1.5)}
            fill={colors.metal}
          />
        </>
      ) : null}
      <Rect x={x} y={top} width={width} height={height} fill={fill(facade)} />
      {facade === "glass" ? (
        <>
          <Path
            d={`M${x + width * 0.36} ${top}h${width * 0.2}L${x + width * 0.28} ${GROUND - 40}h${-width * 0.2}zM${x + width * 0.82} ${top + 30}h${width * 0.12}L${x + width * 0.6} ${GROUND - 60}h${-width * 0.12}z`}
            fill={colors.mist}
            opacity={0.3}
          />
          <Rect
            x={x}
            y={top}
            width={width}
            height={height}
            fill={fill("dusk")}
          />
        </>
      ) : null}
      <Path d={box(x, top, width, 1.5)} fill={colors.metal} />
      <Path d={box(x, top, 1, height)} fill={colors.metal} opacity={0.45} />
    </G>
  );
}

/** A warehouse: ribbed wall, roof, and loading doors with their lamps. */
function Warehouse({
  x,
  width,
  fill,
  colors,
}: {
  x: number;
  width: number;
  fill: string;
  colors: SceneColors;
}) {
  const { eave, doors, ribs } = warehouseParts(x, width);
  return (
    <G>
      <Rect x={x} y={eave} width={width} height={GROUND - eave} fill={fill} />
      <Path d={ribs} stroke={colors.far} strokeWidth={0.6} opacity={0.5} />
      <Path
        d={`M${x - 3} ${eave}L${x + 11} 256.5H${x + width - 11}L${x + width + 3} ${eave}z`}
        fill={colors.roof}
      />
      <Path d={box(x + 12, 277, width - 24, 2.5)} fill={colors.metal} />
      {doors.map((left) => (
        <G key={left}>
          <Rect
            x={left}
            y={299}
            width={34.5}
            height={GROUND - 299}
            fill={colors.far}
            stroke={colors.metal}
            strokeWidth={0.9}
          />
          <Path
            d={`M${left} 308.5h34.5M${left} 317.5h34.5M${left} 326.5h34.5`}
            stroke={colors.metal}
            strokeWidth={0.8}
            opacity={0.5}
          />
          <Rect
            x={left + 11.5}
            y={293.5}
            width={12}
            height={2.4}
            rx={1}
            fill={colors.windowLight}
            opacity={0.8}
          />
        </G>
      ))}
    </G>
  );
}
