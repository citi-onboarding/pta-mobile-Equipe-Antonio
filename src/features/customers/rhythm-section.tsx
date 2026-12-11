import { Text, View } from "react-native";

import { Copy, Panel } from "@/shared/components/manager-page";
import { PurchaseRhythmChart } from "./purchase-rhythm-chart";
import { buildPoints, buildRhythm, buildSummary } from "./rhythm-data";
import { money, type SampleCustomer } from "./sample-data";

const dot = { warn: "bg-warn", bad: "bg-bad", ok: "bg-ok" } as const;
const word = { warn: "text-warn", bad: "text-bad", ok: "text-ok" } as const;

export function RhythmSection({ customer }: { customer: SampleCustomer }) {
  const rhythm = buildRhythm(customer);
  const summary = buildSummary(rhythm);
  return (
    <View className="gap-4">
      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="font-display text-lg text-ink"
        >
          Os pontos ligados
        </Text>
        {buildPoints(customer, rhythm).map((point) => (
          <View key={point.key} className="flex-row items-start gap-2">
            <View
              className={`mt-1.5 size-2.5 rounded-full ${dot[point.tone]}`}
            />
            <Text className="flex-1 font-sans text-base text-ink">
              <Text className={`font-display-semibold ${word[point.tone]}`}>
                {point.label}:
              </Text>{" "}
              {point.text}
            </Text>
          </View>
        ))}
      </View>
      <Panel title="Seis meses de compras e boletos">
        <Copy>{summary}</Copy>
        <PurchaseRhythmChart
          rhythm={rhythm}
          label={`${summary} Compras por mês, de junho a novembro. Dados de exemplo.`}
        />
      </Panel>
      <View className="flex-row gap-3">
        <View className="flex-1 gap-0.5 rounded-lg border border-line bg-surface-raised p-3">
          <Text className="font-sans text-xs text-ink-muted">
            Faturado em 12 meses
          </Text>
          <Text className="font-display-extrabold text-lg text-ink">
            {money(rhythm.billed12)}
          </Text>
        </View>
        <View className="flex-1 gap-0.5 rounded-lg border border-line bg-surface-raised p-3">
          <Text className="font-sans text-xs text-ink-muted">Vencido hoje</Text>
          <Text
            className={`font-display-extrabold text-lg ${customer.overdue > 0 ? "text-bad" : "text-ink"}`}
          >
            {money(customer.overdue)}
          </Text>
        </View>
      </View>
    </View>
  );
}
