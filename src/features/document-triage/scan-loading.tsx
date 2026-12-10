import { useEffect, useState } from "react";
import { Text, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { MiniTruck } from "@/shared/components";
import { useSceneTokens, useTokens } from "@/styles/tokens";

const DOC_WIDTH = 160;
const DOC_HEIGHT = 200;
const SCAN_MS = 1_100;
const TRUCK_WIDTH = 64;
const TRUCK_HEIGHT = (TRUCK_WIDTH * 435) / 2430;
const SWEEP = { height: 36 } as const;
/** Text lines of the mini document: width as a share of the page, and a gap. */
const LINES = [
  { w: 0.3, strong: true },
  { w: 0.62, accent: true },
  { w: 0.84 },
  { w: 0.58 },
  { w: 0.74, gap: true, strong: true },
  { w: 0.84 },
  { w: 0.66 },
  { w: 0.8 },
  { w: 0.5 },
  { w: 0.36, gap: true },
  { w: 0.7 },
] as const;
const DECORATIVE = {
  pointerEvents: "none",
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
} as const;

/**
 * The loading state of the triage: a document inside scanner corners, a light
 * line sweeping down and back, the file name and a bar with the truck at the
 * tip of its fill. One shared value, linear over `durationMs`, drives both the
 * fill and the truck, so the bar grows steadily under the truck. With reduced
 * motion the sweep rests in the middle, the bar stays full and the truck rests
 * at its tip.
 */
export function ScanLoading({
  fileName,
  durationMs,
}: {
  fileName: string;
  durationMs: number;
}) {
  const palette = useTokens();
  const colors = useSceneTokens();
  const reduced = useReducedMotion();
  const [track, setTrack] = useState(0);
  const sweep = useSharedValue(reduced ? 0.5 : 0);
  const fill = useSharedValue(reduced ? 1 : 0);
  const travel = DOC_HEIGHT - SWEEP.height;

  useEffect(() => {
    if (reduced) {
      sweep.value = 0.5;
      return;
    }
    const ease = Easing.inOut(Easing.quad);
    sweep.value = withRepeat(
      withSequence(
        withTiming(1, { duration: SCAN_MS, easing: ease }),
        withTiming(0, { duration: SCAN_MS, easing: ease }),
      ),
      -1,
    );
  }, [reduced, sweep]);

  useEffect(() => {
    if (reduced) {
      fill.value = 1;
      return;
    }
    fill.value = 0;
    fill.value = withTiming(1, {
      duration: durationMs,
      easing: Easing.linear,
    });
  }, [reduced, durationMs, fill]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sweep.value * travel }],
  }));
  const barStyle = useAnimatedStyle(() => ({ width: fill.value * track }));
  const truckStyle = useAnimatedStyle(() => ({
    transform: [
      {
        // Tip = fill * track always lies under the truck: [left, left + width].
        translateX: fill.value * Math.max(0, track - TRUCK_WIDTH),
      },
    ],
  }));

  const corner = (position: object) => (
    <View
      style={[
        {
          position: "absolute",
          width: 26,
          height: 26,
          borderColor: palette.azul,
        },
        position,
      ]}
    />
  );

  return (
    <View
      testID="scan-loading"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Montando o resultado..."
      accessibilityValue={{ min: 0, max: 100 }}
      style={{
        alignItems: "center",
        gap: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: palette.line,
        backgroundColor: palette.surfaceAlt,
        paddingVertical: 24,
        paddingHorizontal: 20,
      }}
    >
      <View
        {...DECORATIVE}
        style={{ width: DOC_WIDTH + 52, height: DOC_HEIGHT + 52 }}
      >
        {corner({
          left: 0,
          top: 0,
          borderLeftWidth: 2,
          borderTopWidth: 2,
          borderTopLeftRadius: 8,
        })}
        {corner({
          right: 0,
          top: 0,
          borderRightWidth: 2,
          borderTopWidth: 2,
          borderTopRightRadius: 8,
        })}
        {corner({
          left: 0,
          bottom: 0,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderBottomLeftRadius: 8,
        })}
        {corner({
          right: 0,
          bottom: 0,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderBottomRightRadius: 8,
        })}
        <View
          testID="scan-document"
          style={{
            position: "absolute",
            left: 26,
            top: 26,
            width: DOC_WIDTH,
            height: DOC_HEIGHT,
            overflow: "hidden",
            borderRadius: 10,
            borderWidth: 1,
            borderColor: palette.lineForte,
            backgroundColor: palette.surface,
            padding: 14,
            gap: 7,
          }}
        >
          {LINES.map((line, index) => (
            <View
              key={index}
              style={{
                width: `${line.w * 100}%`,
                height: index === 0 ? 7 : 4,
                borderRadius: 2,
                marginTop: "gap" in line ? 10 : 0,
                backgroundColor:
                  index === 0
                    ? palette.azul
                    : "accent" in line
                      ? palette.azulHover
                      : palette.line,
              }}
            />
          ))}
          <Animated.View
            testID="scan-sweep"
            style={[
              {
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: SWEEP.height,
                borderBottomWidth: 2,
                borderBottomColor: palette.azulHover,
                backgroundColor: palette.azul,
                opacity: 0.35,
              },
              sweepStyle,
            ]}
          />
        </View>
      </View>
      <Text
        {...DECORATIVE}
        numberOfLines={2}
        style={{ color: palette.inkMuted, textAlign: "center", fontSize: 13 }}
      >
        {fileName}
      </Text>
      <View
        {...DECORATIVE}
        style={{ width: "100%", maxWidth: 280, height: TRUCK_HEIGHT + 10 }}
        onLayout={(event: LayoutChangeEvent) =>
          setTrack(event.nativeEvent.layout.width)
        }
      >
        <Animated.View
          testID="scan-truck"
          style={[{ position: "absolute", left: 0, top: 0 }, truckStyle]}
        >
          <MiniTruck width={TRUCK_WIDTH} colors={colors} palette={palette} />
        </Animated.View>
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 4,
            borderRadius: 2,
            backgroundColor: palette.line,
            overflow: "hidden",
          }}
        >
          <Animated.View
            testID="scan-bar"
            style={[
              {
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.azulHover,
              },
              barStyle,
            ]}
          />
        </View>
      </View>
      <Text
        {...DECORATIVE}
        style={{ color: palette.ink, fontSize: 16, fontWeight: "500" }}
      >
        Montando o resultado...
      </Text>
    </View>
  );
}
