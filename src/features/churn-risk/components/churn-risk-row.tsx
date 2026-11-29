import { Text, View } from "react-native";

import { cardClassName } from "@/shared/components";
import { formatCalendarDate } from "@/shared/utils";

import type { ListedRecord } from "../types";
import { bandName, RiskBandBadge } from "./risk-band-badge";
import { typography } from "./typography";

/**
 * One customer at risk: name, seller, band, main reason and calculation date.
 * Read-only, so not pressable. A screen reader reads it as one sentence; the
 * seller is named through the portfolio, "carteira de Patrícia", because the
 * app cannot know a seller's gender (design D9). Long texts wrap.
 */
export function ChurnRiskRow({ record }: { record: ListedRecord }) {
  const calculated = `calculado em ${formatCalendarDate(record.calculatedOn)}`;
  const spoken = [
    record.customer.name,
    `carteira de ${record.seller.name}`,
    `risco ${bandName(record.band)}`,
    record.reason,
    calculated,
  ].join(", ");

  return (
    <View
      testID="churn-risk-row"
      accessible
      accessibilityLabel={spoken}
      className={`gap-2 ${cardClassName}`}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-display-semibold text-[13px] leading-4 text-ink-muted">
            {record.customer.name}
          </Text>
          <Text className="font-medium text-sm text-ink-muted">
            {`Carteira de ${record.seller.name}`}
          </Text>
        </View>
        <RiskBandBadge band={record.band} />
      </View>
      <Text testID="churn-risk-reason" className="font-sans text-base text-ink">
        {record.reason}
      </Text>
      <Text
        className="font-medium text-sm text-ink-muted"
        style={typography.numbers}
      >
        {calculated}
      </Text>
    </View>
  );
}
