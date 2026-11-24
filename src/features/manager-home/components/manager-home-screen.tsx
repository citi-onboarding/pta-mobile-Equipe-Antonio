import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatCurrency } from "@/shared/utils";

import { getSampleOverview } from "../sample-data";
import type { ManagerOverview } from "../types";
import { formatPercent, weekOverWeekPercent } from "../week-comparison";
import { IndicatorCard } from "./indicator-card";

export type ManagerHomeScreenProps = {
  overview?: ManagerOverview;
};

const NOTHING_TO_COMPARE = "sem semana anterior para comparar";

/**
 * The sales manager's home (US-016): the week's four indicators, in the
 * order the DocuData task lists them. Without data it shows the sample
 * numbers. The screen only draws; the numbers and their rules come from
 * `sample-data.ts` and `week-comparison.ts`.
 */
export function ManagerHomeScreen({
  overview = getSampleOverview(),
}: ManagerHomeScreenProps) {
  const insets = useSafeAreaInsets();
  const {
    weeklyRevenueCents,
    previousWeeklyRevenueCents,
    lateCustomers,
    riskCustomers,
  } = overview;

  const change = weekOverWeekPercent(
    weeklyRevenueCents,
    previousWeeklyRevenueCents,
  );
  const changeText = change === null ? null : formatPercent(change);

  return (
    <ScrollView
      testID="manager-home"
      className="flex-1 bg-background"
      contentContainerClassName="gap-3 px-4"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <IndicatorCard
        testID="card-revenue"
        title="Faturamento da semana"
        value={formatCurrency(weeklyRevenueCents)}
        detail={
          changeText === null
            ? NOTHING_TO_COMPARE
            : `${changeText} vs. semana anterior`
        }
      />
      <IndicatorCard
        testID="card-comparison"
        title="Comparação com a semana anterior"
        value={changeText ?? "—"}
        detail={
          changeText === null
            ? NOTHING_TO_COMPARE
            : `${formatCurrency(previousWeeklyRevenueCents)} na semana anterior`
        }
      />
      <IndicatorCard
        testID="card-late"
        title="Clientes em atraso"
        value={String(lateCustomers.count)}
        detail={
          lateCustomers.count === 0
            ? "nenhum título vencido"
            : `${formatCurrency(lateCustomers.overdueCents)} vencidos`
        }
      />
      <IndicatorCard
        testID="card-risk"
        title="Clientes em risco"
        value={`${riskCustomers.high} alto · ${riskCustomers.medium} médio`}
      />
    </ScrollView>
  );
}
