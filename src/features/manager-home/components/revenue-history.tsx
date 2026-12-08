import { useContext } from "react";
import { StyleSheet, Text, View, type DimensionValue } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ExampleNotice } from "@/shared/components/manager-page";
import { formatCurrency } from "@/shared/utils";
import { ThemeSchemeContext } from "@/styles/theme";
import tokens from "@/styles/tokens";

import { formatIsoDayMonth } from "../closed-week";
import { getSampleRevenueHistory } from "../sample-data";
import type { Week } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;
const CHART_HEIGHT = 92;
const BOLT = "M44 13L31 34H39L34 51L52 28H43L49 13Z";

const styles = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});

/** The start of the week twelve weeks before this one, "YYYY-MM-DD". */
function firstWeekStart(week: Week): string {
  const start = Date.parse(`${week.start}T00:00:00Z`) - 12 * 7 * DAY_MS;
  return new Date(start).toISOString().slice(0, 10);
}

type Colors = (typeof tokens.revenueHistory)["light"];
type Position = "below" | "within" | "above";

function positionOf(
  cents: number,
  range: { low: number; high: number },
): Position {
  if (cents < range.low) return "below";
  return cents > range.high ? "above" : "within";
}

/** How a bar looks: the last closed week stands apart from its position. */
function barLook(position: Position, isLast: boolean, colors: Colors) {
  if (isLast) {
    return {
      backgroundColor: colors.selected,
      boxShadow: colors.selectedGlow,
    };
  }
  return {
    below: { backgroundColor: colors.low },
    within: { backgroundColor: colors.mid },
    above: { backgroundColor: colors.high, boxShadow: colors.highGlow },
  }[position];
}

function Legend({ colors }: { colors: Colors }) {
  const entries = [
    { label: "Abaixo da faixa", color: colors.low },
    { label: "Na faixa normal", color: colors.mid },
    { label: "Acima da faixa", color: colors.high },
    { label: "Semana passada", color: colors.selected },
  ];

  return (
    <View className="flex-row flex-wrap gap-x-3.5 gap-y-1.5">
      {entries.map(({ label, color }) => (
        <View key={label} className="flex-row items-center gap-1.5">
          <View
            className="h-2.5 w-2.5"
            style={{
              backgroundColor: color,
              borderRadius: tokens.revenueHistory.swatchRadius,
            }}
          />
          <Text className="font-sans text-xs text-ink-muted">{label}</Text>
        </View>
      ))}
    </View>
  );
}

/**
 * The 13 weeks behind the revenue figure, against the normal range. Every
 * amount here is an example, so nothing judges the real revenue by it.
 */
export function RevenueHistory({ week }: { week: Week }) {
  const scheme = useContext(ThemeSchemeContext) ?? "light";
  const colors = tokens.revenueHistory[scheme];
  const { weeksCents, rangeCents } = getSampleRevenueHistory();
  const top = Math.max(...weeksCents);
  const share = (cents: number): DimensionValue => `${(cents / top) * 100}%`;
  const positions = weeksCents.map((cents) => positionOf(cents, rangeCents));
  const previous = positions.slice(0, -1);
  const count = (wanted: Position) =>
    previous.filter((position) => position === wanted).length;

  return (
    <View testID="revenue-history" className="mt-2 gap-2">
      <ExampleNotice />
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Gráfico de exemplo das 12 semanas anteriores: ${count("below")} abaixo, ${count("within")} na faixa e ${count("above")} acima`}
        className="mt-3"
        style={{ height: CHART_HEIGHT }}
      >
        <View
          className="absolute -left-1 -right-1 border-y border-dashed border-line-forte"
          style={{
            backgroundColor: colors.band,
            bottom: share(rangeCents.low),
            height: share(rangeCents.high - rangeCents.low),
          }}
        />
        <View className="h-full flex-row items-end gap-[5px]">
          {weeksCents.map((cents, index) => {
            const isLast = index === weeksCents.length - 1;
            return (
              <View
                key={index}
                testID="history-bar"
                className="flex-1 items-center justify-center rounded-t"
                style={{
                  height: share(cents),
                  ...barLook(positions[index], isLast, colors),
                }}
              >
                {isLast ? (
                  <Svg width={9} height={17} viewBox="31 13 21 38">
                    <Path d={BOLT} fill={colors.bolt} />
                  </Svg>
                ) : null}
              </View>
            );
          })}
        </View>
      </View>
      <View className="flex-row justify-between">
        <Text
          className="font-sans text-xs text-ink-muted"
          style={styles.numbers}
        >
          {formatIsoDayMonth(firstWeekStart(week))}
        </Text>
        <Text className="font-sans text-xs text-ink-muted">
          últimas 13 semanas
        </Text>
        <Text className="font-semibold text-xs text-ink">semana passada</Text>
      </View>
      <Legend colors={colors} />
      <Text
        className="font-sans text-sm leading-5 text-ink-muted"
        style={styles.numbers}
      >
        Faixa normal (metade central das últimas 12 semanas):{" "}
        {formatCurrency(rangeCents.low)} a {formatCurrency(rangeCents.high)}
      </Text>
    </View>
  );
}
