import { Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Panel } from "@/shared/components/manager-page";
import { formatCurrency } from "@/shared/utils";
import { useTokens } from "@/styles/tokens";

import type { ListedRecord } from "../types";
import { typography } from "./typography";

const LEGEND =
  "Cada bloco é um cliente, na largura do que faturou em 12 meses. Azul claro com brilho: risco alto. Azul apagado: médio. Com raio: já encaminhado.";

/** What a record billed in 12 months; a record without it counts as zero. */
export const revenueOf = (record: ListedRecord) => record.revenue12mCents ?? 0;

/** Greater revenue first; the sort is stable, so ties keep the source order. */
export const byRevenue = (records: ListedRecord[]) =>
  [...records].sort((a, b) => revenueOf(b) - revenueOf(a));

/**
 * The money behind the list: how much of the 12-month revenue is already with
 * the sellers, and one block per customer, as wide as its revenue. The band is
 * told by the legend and by the spoken summary, not by the color alone.
 */
export function RevenueBlocks({
  records,
  forwarded,
}: {
  records: ListedRecord[];
  forwarded: ReadonlySet<string>;
}) {
  const { energia } = useTokens();
  const total = records.reduce((sum, record) => sum + revenueOf(record), 0);
  const sent = records
    .filter((record) => forwarded.has(record.customer.id))
    .reduce((sum, record) => sum + revenueOf(record), 0);
  const high = records.filter((record) => record.band === "high").length;
  const spoken = `${records.length} clientes: ${high} com risco alto, ${records.length - high} com risco médio, ${forwarded.size} já encaminhados`;

  return (
    <Panel testID="revenue-blocks" accent>
      <Text
        className="font-sans text-base leading-6 text-ink-muted"
        style={typography.numbers}
      >
        <Text className="font-display text-lg text-ink">
          {formatCurrency(sent)}
        </Text>
        {` de ${formatCurrency(total)} faturados em 12 meses já encaminhados aos vendedores`}
      </Text>
      <View
        testID="revenue-bar"
        accessible
        accessibilityLabel={spoken}
        className="h-9 flex-row gap-0.5"
      >
        {records.map((record) => {
          const high = record.band === "high";
          const sentOut = forwarded.has(record.customer.id);
          return (
            <View
              key={record.customer.id}
              testID={`revenue-block-${record.band}`}
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              className={`items-center justify-center rounded-sm ${high ? "bg-energia" : "bg-azul opacity-40"} ${sentOut ? "border-2 border-ink" : ""}`}
              style={[
                { flexGrow: Math.max(revenueOf(record), 1), flexBasis: 0 },
                { minWidth: 6 },
                high
                  ? {
                      shadowColor: energia,
                      shadowOpacity: 0.8,
                      shadowRadius: 6,
                      shadowOffset: { width: 0, height: 0 },
                      elevation: 4,
                    }
                  : null,
              ]}
            >
              {sentOut ? (
                <Svg
                  testID="revenue-block-bolt"
                  aria-hidden
                  width={12}
                  height={12}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  color={energia}
                >
                  <Path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
                </Svg>
              ) : null}
            </View>
          );
        })}
      </View>
      <Text className="font-sans text-sm leading-5 text-ink-muted">
        {LEGEND}
      </Text>
    </Panel>
  );
}
