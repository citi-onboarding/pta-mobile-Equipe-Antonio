import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

import artwork from "@/styles/brand/logo-paths.json";

import type { useSceneTokens, useTokens } from "@/styles/tokens";

type Palette = ReturnType<typeof useTokens>;
type SceneColors = ReturnType<typeof useSceneTokens>;

/** The truck is drawn on this box, as on the web; every measure is in its units. */
export const TRUCK_BOX = { x: 500, y: 90, width: 2430, height: 435 };
/** Where the wheels sit on that drawing: centers and the drawn radius. */
export const WHEEL_SPOTS = [
  ["rear", 662],
  ["middle", 802],
  ["front", 1547],
] as const;
export const WHEEL_Y = 443;
export const WHEEL_RADIUS = 53;

/** The headlight, the ground shadow and the road behind the truck. */
export function TruckLight({ colors }: { colors: SceneColors }) {
  return (
    <>
      <Defs>
        <LinearGradient
          id="truck-beam"
          gradientUnits="userSpaceOnUse"
          x1={1683}
          x2={2800}
          y1={0}
          y2={0}
        >
          <Stop offset={0} stopColor={colors.windowLight} stopOpacity={0.44} />
          <Stop
            offset={0.5}
            stopColor={colors.windowLight}
            stopOpacity={0.25}
          />
          <Stop offset={1} stopColor={colors.windowLight} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        testID="truck-beam"
        d="M1680 334L2800 232V480L1680 357z"
        fill="url(#truck-beam)"
      />
      <Ellipse
        cx={1115}
        cy={503}
        rx={620}
        ry={13}
        fill={colors.pneu}
        opacity={0.6}
      />
    </>
  );
}

/** The trailer with the logo, the cab, the chassis and the lights. */
export function TruckBody({
  colors,
  palette,
}: {
  colors: SceneColors;
  palette: Palette;
}) {
  const { parts } = artwork;
  return (
    <>
      <Defs>
        <LinearGradient id="truck-trailer" x1={0} x2={0} y1={0} y2={1}>
          <Stop offset={0} stopColor={palette.ink} />
          <Stop offset={0.45} stopColor={colors.bau} />
          <Stop offset={1} stopColor={colors.bauBorda} />
        </LinearGradient>
        <LinearGradient
          id="truck-cab"
          gradientUnits="userSpaceOnUse"
          x1={0}
          x2={0}
          y1={110}
          y2={425}
        >
          <Stop offset={0} stopColor={colors.cabine} />
          <Stop offset={0.35} stopColor={colors.cabineMid} />
          <Stop offset={0.65} stopColor={colors.marcaAzul} />
          <Stop offset={1} stopColor={colors.cabineShadow} />
        </LinearGradient>
        <LinearGradient id="truck-window" x1={0} x2={0} y1={0} y2={1}>
          <Stop offset={0} stopColor={colors.metal} />
          <Stop offset={0.5} stopColor={colors.vidro} />
          <Stop offset={1} stopColor={colors.horizon} />
        </LinearGradient>
      </Defs>

      {/* Chassis, tank and mud flap. */}
      <Path d="M545 380H1640V422H545z" fill={colors.chassi} />
      <Rect
        x={902}
        y={404}
        width={348}
        height={52}
        rx={9}
        fill={colors.warehouseTop}
      />
      <Path
        d="M918 421H1236M918 439H1236"
        strokeWidth={3}
        stroke={palette.lineForte}
        opacity={0.5}
      />
      <Circle cx={662} cy={443} r={60} fill={colors.chassi} />
      <Circle cx={802} cy={443} r={60} fill={colors.chassi} />

      {/* Trailer. */}
      <G testID="truck-trailer">
        <Path d="M535 97H1373V387H535z" fill={palette.prata} />
        <Path d="M547 97H1361V364H547z" fill="url(#truck-trailer)" />
        <Path d="M547 97H1361V103H547z" fill={palette.ink} />
        <Path d="M547 362H1361V371H547z" fill={colors.metal} />
        <Path d="M535 97H547V387H535z" fill={palette.lineForte} />
        <Path
          d="M594 115V360M653 115V360M713 115V360M772 115V360M832 115V360M892 115V360M951 115V360M1011 115V360M1071 115V360M1130 115V360M1190 115V360M1250 115V360M1310 115V360"
          strokeWidth={2.5}
          stroke={palette.prata}
          opacity={0.75}
        />
        <Rect
          x={534}
          y={334}
          width={13}
          height={42}
          rx={3}
          fill={colors.signal}
        />
        <Circle cx={960} cy={387} r={6.5} fill={palette.warn} />
        <G testID="truck-logo" transform="translate(646 162.4) scale(2.2)">
          <Path
            fill={colors.marcaAzul}
            fillRule="evenodd"
            d={parts.simbolo.d}
          />
          <G transform="translate(0 9.6)">
            <Path fill={colors.marcaTinta} d={parts.distri.d} />
            <Path fill={colors.marcaAzul} d={parts.lux.d} />
          </G>
        </G>
      </G>

      {/* Cab. */}
      <G testID="truck-cab">
        <Path
          d="M1391 134Q1408 116 1436 110Q1500 104 1546 131Q1600 162 1622 222L1634 254Q1640 268 1652 276Q1686 304 1686 346V388L1640 424H1391z"
          fill="url(#truck-cab)"
        />
        <Path
          d="M1391 134Q1408 116 1436 110Q1500 104 1546 131L1560 141Q1480 130 1391 146z"
          fill={colors.marcaAzul}
        />
        <Path
          d="M1546 131Q1600 162 1622 222L1634 254L1612 232Q1580 160 1530 138z"
          fill={palette.azul}
          opacity={0.45}
        />
        <Path
          d="M1403 158V402"
          strokeWidth={3}
          stroke={palette.azul}
          opacity={0.5}
        />
        <Path
          d="M1467 154V410M1474 301H1642"
          fill="none"
          strokeWidth={3}
          stroke={colors.marcaTinta}
          opacity={0.6}
        />
        <Path
          d="M1480 162H1540Q1586 186 1622 278H1480z"
          fill="url(#truck-window)"
        />
        <Path
          d="M1497 162h22l-28 116h-11v-46zM1532 162l10 2l-32 114h-8z"
          fill={palette.ink}
          opacity={0.12}
        />
        <Path d="M1612 232h28v46q-18 4-18-4z" fill={colors.chassi} />
        <Rect
          x={1489}
          y={318}
          width={38}
          height={10}
          rx={4}
          fill={colors.windowLight}
          opacity={0.85}
        />
        <Path
          d="M1622 387H1686V418Q1686 426 1678 426H1622z"
          fill={colors.chassi}
        />
        <Path d="M1637 331L1686 343V358L1638 350z" fill={palette.ink} />
        <Path
          d="M1641 367L1681 372"
          strokeWidth={5}
          strokeLinecap="round"
          stroke={palette.energia}
        />
        <Circle cx={1407} cy={404} r={6.5} fill={palette.warn} />
        <Circle cx={1547} cy={443} r={57} fill={colors.chassi} />
      </G>
    </>
  );
}

/** One wheel, drawn in its own box so that it can turn about its center. */
export function TruckWheel({
  colors,
  palette,
}: {
  colors: SceneColors;
  palette: Palette;
}) {
  return (
    <Svg width="100%" height="100%" viewBox="-53 -53 106 106">
      <Circle r={53} fill={colors.pneu} />
      <Circle
        r={49}
        fill="none"
        strokeWidth={2}
        stroke={palette.lineForte}
        opacity={0.5}
      />
      <Circle r={35} fill={colors.bau} opacity={0.82} />
      <Circle
        r={33}
        fill="none"
        strokeWidth={3}
        stroke={palette.ink}
        opacity={0.45}
      />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <Circle
          key={angle}
          cy={-21}
          r={7}
          transform={`rotate(${angle})`}
          fill={colors.chassi}
        />
      ))}
      <Circle r={11} fill={colors.chassi} />
      <Circle r={6} fill={palette.prata} />
    </Svg>
  );
}

/** The whole truck, still, drawn at the given width (for small decorations). */
export function MiniTruck({
  width,
  colors,
  palette,
}: {
  width: number;
  colors: SceneColors;
  palette: Palette;
}) {
  const height = (width * TRUCK_BOX.height) / TRUCK_BOX.width;
  return (
    <Svg
      testID="mini-truck"
      width={width}
      height={height}
      viewBox={`${TRUCK_BOX.x} ${TRUCK_BOX.y} ${TRUCK_BOX.width} ${TRUCK_BOX.height}`}
    >
      <TruckLight colors={colors} />
      <TruckBody colors={colors} palette={palette} />
      {WHEEL_SPOTS.map(([place, cx]) => (
        <G key={place} transform={`translate(${cx} ${WHEEL_Y})`}>
          <Circle r={WHEEL_RADIUS} fill={colors.pneu} />
          <Circle r={WHEEL_RADIUS * 0.4} fill={colors.chassi} />
        </G>
      ))}
    </Svg>
  );
}
