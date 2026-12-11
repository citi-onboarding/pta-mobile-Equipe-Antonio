import { useState, type ReactNode } from "react";
import { View } from "react-native";

import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth, weekBack } from "../closed-week";
import { getSampleRevenueHistory } from "../sample-data";
import { countCustomers } from "../summary-text";
import type { ManagerBreakdowns, ManagerOverview } from "../types";
import { describeWeekChange, weekChangeDirection } from "../week-comparison";
import { buildWeekSummaryText } from "../week-summary-text";
import { Button } from "@/shared/components";

import { CopySummaryButton } from "./copy-summary-button";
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
  onOpenSummary,
  breakdowns,
  children,
}: {
  figures?: AggregateFigures;
  isSample?: boolean;
  /** Given only when there is an overdue list to open. */
  onOpenLateList?: () => void;
  /** How the overdue amount splits by age, when the titles are known. */
  lateAges?: ReactNode;
  /** Shown inside the revenue summary, when there is one to show. */
  history?: (chart: {
    chosen: number;
    onChoose: (index: number) => void;
  }) => ReactNode;
  /** Given only for a live reading: opens the summary for the board. */
  onOpenSummary?: () => void;
  /** Sellers and states of the closed week, for the copied summary. */
  breakdowns?: Partial<Pick<ManagerBreakdowns, "bySeller" | "byState">>;
  children?: ReactNode;
}) {
  const { weeksCents } = getSampleRevenueHistory();
  const lastIndex = weeksCents.length - 1;
  const [chosen, setChosen] = useState(lastIndex);
  // The last bar is the closed week itself; another bar is an example week.
  const isReal = chosen === lastIndex;
  const view = figures && {
    week: isReal ? figures.week : weekBack(figures.week, lastIndex - chosen),
    revenueCents: isReal ? figures.weeklyRevenueCents : weeksCents[chosen]!,
    previousCents: isReal
      ? figures.previousWeeklyRevenueCents
      : (weeksCents[chosen - 1] ?? 0),
    sample: isReal ? isSample : true,
  };

  const comparison =
    (view &&
      describeWeekChange(view.revenueCents, view.previousCents, {
        wholePercent: view.sample,
      })) ??
    NOTHING_TO_COMPARE;

  const direction =
    view &&
    weekChangeDirection(view.revenueCents, view.previousCents, {
      wholePercent: view.sample,
    });

  return (
    <>
      {figures && view ? (
        <OverviewSection
          testID="section-week"
          title={`${isReal ? "Semana passada" : "Semana de"} ${isReal ? "(" : ""}${formatIsoDayMonth(view.week.start)} a ${formatIsoDayMonth(view.week.end)}${isReal ? ")" : ""}`}
        >
          <IndicatorCard
            testID="card-revenue"
            variant="summary"
            title="Faturamento"
            value={formatCurrency(view.revenueCents)}
            detail={comparison}
            detailMark={direction}
            isSample={view.sample}
          >
            {history?.({ chosen, onChoose: setChosen })}
            {/* With a summary sheet, copying lives inside it. */}
            {onOpenSummary ? null : (
              <CopySummaryButton
                resetKey={view.week.start}
                text={buildWeekSummaryText({
                  week: view.week,
                  revenueCents: view.revenueCents,
                  previousCents: view.previousCents,
                  isSample: view.sample,
                  sellers: isReal
                    ? breakdowns?.bySeller?.map((row) => ({
                        name: row.seller,
                        totalCents: row.totalCents,
                      }))
                    : undefined,
                  states: isReal
                    ? breakdowns?.byState?.map((row) => ({
                        name: row.state,
                        totalCents: row.totalCents,
                      }))
                    : undefined,
                })}
              />
            )}
            {onOpenSummary ? (
              <View className="items-start">
                <Button
                  accessibilityLabel="Resumo da semana"
                  label="Resumo da semana"
                  variant="primary"
                  onPress={onOpenSummary}
                />
              </View>
            ) : null}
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
