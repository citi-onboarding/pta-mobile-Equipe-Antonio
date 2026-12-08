import type { ReactNode } from "react";
import { View } from "react-native";

import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "../closed-week";
import { countCustomers } from "../summary-text";
import type { ManagerOverview } from "../types";
import { describeWeekChange } from "../week-comparison";
import { IndicatorCard } from "./indicator-card";
import { OverviewSection } from "./overview-section";

type AggregateFigures = Pick<
  ManagerOverview,
  "week" | "weeklyRevenueCents" | "previousWeeklyRevenueCents" | "lateCustomers"
>;

const NOTHING_TO_COMPARE = "sem semana anterior para comparar";

export function OverviewIndicators({
  figures,
  isSample = false,
  onOpenLateList,
  lateAges,
  history,
  children,
}: {
  figures?: AggregateFigures;
  isSample?: boolean;
  /** Given only when there is an overdue list to open. */
  onOpenLateList?: () => void;
  /** How the overdue amount splits by age, when the titles are known. */
  lateAges?: ReactNode;
  /** Shown inside the revenue summary, when there is one to show. */
  history?: ReactNode;
  children?: ReactNode;
}) {
  const comparison =
    (figures &&
      describeWeekChange(
        figures.weeklyRevenueCents,
        figures.previousWeeklyRevenueCents,
        { wholePercent: isSample },
      )) ??
    NOTHING_TO_COMPARE;

  return (
    <>
      {figures ? (
        <OverviewSection
          testID="section-week"
          title={`Semana passada (${formatIsoDayMonth(figures.week.start)} a ${formatIsoDayMonth(figures.week.end)})`}
        >
          <IndicatorCard
            testID="card-revenue"
            variant="summary"
            title="Faturamento"
            value={formatCurrency(figures.weeklyRevenueCents)}
            detail={comparison}
            isSample={isSample}
          >
            {history}
          </IndicatorCard>
        </OverviewSection>
      ) : null}
      <OverviewSection testID="section-today" title="Hoje">
        <View className="flex-row gap-2.5">
          {figures ? (
            <IndicatorCard
              testID="card-late"
              title="Em atraso"
              value={countCustomers(figures.lateCustomers.count)}
              detail={
                figures.lateCustomers.count === 0
                  ? "nenhum título vencido"
                  : `${formatCurrency(figures.lateCustomers.overdueCents)} vencidos`
              }
              isSample={isSample}
              chart={lateAges}
              action="Ver lista"
              onPress={onOpenLateList}
              accessibilityHint={
                onOpenLateList ? "abre a lista de atrasos" : undefined
              }
            />
          ) : null}
          {children}
        </View>
      </OverviewSection>
    </>
  );
}
