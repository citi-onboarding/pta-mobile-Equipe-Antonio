import { useContext } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import { ExampleNotice } from "@/shared/components/manager-page";
import { formatCurrency } from "@/shared/utils";
import { ThemeSchemeContext } from "@/styles/theme";
import tokens from "@/styles/tokens";

import { formatIsoDayMonth, weekBack } from "../closed-week";
import { getSampleRevenueHistory } from "../sample-data";
import type { Week } from "../types";

const CHART_HEIGHT = 92;
const BOLT = "M44 13L31 34H39L34 51L52 28H43L49 13Z";

const styles = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});

/** An amount in thousands, as the web's chart names the chosen week. */
function thousands(cents: number): string {
  return `R$ ${Math.round(cents / 100_000)} mil`;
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

/** How a bar looks: the week chosen stands apart from its position. */
function barLook(position: Position, isChosen: boolean, colors: Colors) {
  if (isChosen) {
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
    { label: "Semana escolhida", color: colors.selected },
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
 * week is a button; the card above the chart follows the one chosen. Every
 * amount here is an example, so nothing judges the real revenue by it.
 */
export function RevenueHistory({
  week,
  chosen,
  onChoose,
}: {
  week: Week;
  chosen: number;
  onChoose: (index: number) => void;
}) {
  const scheme = useContext(ThemeSchemeContext) ?? "light";
  const colors = tokens.revenueHistory[scheme];
  const { weeksCents, rangeCents } = getSampleRevenueHistory();
  const lastIndex = weeksCents.length - 1;
  const top = Math.max(...weeksCents);
  const share = (cents: number): DimensionValue => `${(cents / top) * 100}%`;
  const positions = weeksCents.map((cents) => positionOf(cents, rangeCents));
  const previous = positions.slice(0, -1);
  const count = (wanted: Position) =>
    previous.filter((position) => position === wanted).length;
  const startOf = (index: number) => weekBack(week, lastIndex - index).start;

  return (
    <View testID="revenue-history" className="mt-2 gap-2">
      <ExampleNotice />
      <View
        accessibilityLabel={`Gráfico de exemplo das 12 semanas anteriores: ${count("below")} abaixo, ${count("within")} na faixa e ${count("above")} acima`}
        className="mt-3"
        style={{ height: CHART_HEIGHT }}
      >
        <View
          pointerEvents="none"
          className="absolute -left-1 -right-1 border-y border-dashed border-line-forte"
          style={{
            backgroundColor: colors.band,
            bottom: share(rangeCents.low),
            height: share(rangeCents.high - rangeCents.low),
          }}
        />
        <View className="h-full flex-row items-end gap-[5px]">
          {weeksCents.map((cents, index) => {
            const isChosen = index === chosen;
            const alignment =
              index >= lastIndex - 1
                ? { right: 0, textAlign: "right" as const }
                : index <= 1
                  ? { left: 0, textAlign: "left" as const }
                  : { left: -26, textAlign: "center" as const };
            return (
              <Pressable
                key={index}
                accessibilityRole="button"
                accessibilityLabel={`Semana de ${formatIsoDayMonth(startOf(index))}: ${formatCurrency(cents)}`}
                accessibilityState={{ selected: isChosen }}
                onPress={() => onChoose(index)}
                className="h-full flex-1 justify-end"
              >
                {isChosen ? (
                  <Text
                    testID="history-amount"
                    className="absolute font-semibold text-xs text-ink"
                    style={[
                      styles.numbers,
                      alignment,
                      {
                        bottom: share(cents),
                        marginBottom: 4,
                        width: 72,
                      },
                    ]}
                  >
                    {thousands(cents)}
                  </Text>
                ) : null}
                <View
                  testID="history-bar"
                  className="items-center justify-center rounded-t"
                  style={{
                    height: share(cents),
                    ...barLook(positions[index], isChosen, colors),
                  }}
                >
                  {isChosen ? (
                    <Svg width={9} height={17} viewBox="31 13 21 38">
                      <Path d={BOLT} fill={colors.bolt} />
                    </Svg>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View className="flex-row justify-between">
        <Text
          className="font-sans text-xs text-ink-muted"
          style={styles.numbers}
        >
          {formatIsoDayMonth(startOf(0))}
        </Text>
        <Text className="font-sans text-xs text-ink-muted">
          últimas 13 semanas
        </Text>
        <Text className="font-semibold text-xs text-ink" style={styles.numbers}>
          {chosen === lastIndex
            ? "semana passada"
            : `semana de ${formatIsoDayMonth(startOf(chosen))}`}
        </Text>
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
