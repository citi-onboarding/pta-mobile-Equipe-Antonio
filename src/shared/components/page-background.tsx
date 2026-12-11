import { useContext, useId, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import { ThemeSchemeContext } from "@/styles/theme";
import tokens from "@/styles/tokens";

/** The board backdrop: a dot grid over two soft glows. Decorative only. */
export function PageBackground({ children }: { children: ReactNode }) {
  const scheme = useContext(ThemeSchemeContext) ?? "light";
  const { dot, glowTop, glowBottom } = tokens.boardTexture[scheme];
  const { spacing } = tokens.boardTexture;
  // Several screens stay mounted at once on web, so each needs its own ids.
  const id = useId().replace(/\W/g, "");
  const glows = [
    { name: `top${id}`, glow: glowTop, cx: "92%", cy: 40, rx: 630, ry: 448 },
    {
      name: `bottom${id}`,
      glow: glowBottom,
      cx: "0%",
      cy: "100%",
      rx: 574,
      ry: 504,
    },
  ];

  return (
    <View
      testID="page-background"
      className="flex-1 overflow-hidden bg-surface"
    >
      <View
        pointerEvents="none"
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        <Svg width="100%" height="100%">
          <Defs>
            {glows.map(({ name, glow }) => (
              <RadialGradient key={name} id={name}>
                <Stop
                  offset="0"
                  stopColor={glow.color}
                  stopOpacity={glow.opacity}
                />
                <Stop offset="1" stopColor={glow.color} stopOpacity={0} />
              </RadialGradient>
            ))}
            <Pattern
              id={`dots${id}`}
              width={spacing}
              height={spacing}
              patternUnits="userSpaceOnUse"
            >
              <Circle
                cx={spacing / 2}
                cy={spacing / 2}
                r={1.2}
                fill={dot.color}
                fillOpacity={dot.opacity}
              />
            </Pattern>
          </Defs>
          {glows.map(({ name, cx, cy, rx, ry }) => (
            <Ellipse
              key={name}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={`url(#${name})`}
            />
          ))}
          <Rect width="100%" height="100%" fill={`url(#dots${id})`} />
        </Svg>
      </View>
      {children}
    </View>
  );
}
