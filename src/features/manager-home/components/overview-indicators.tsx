import type { ReactNode } from "react";

import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "../closed-week";
import type { ManagerOverview } from "../types";
import {
  formatPercent,
  formatPercentTenths,
  weekOverWeekPercent,
  weekOverWeekTenths,
} from "../week-comparison";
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
  children,
}: {
  figures?: AggregateFigures;
  isSample?: boolean;
  children?: ReactNode;
}) {
  const change = figures
    ? isSample
      ? weekOverWeekPercent(
          figures.weeklyRevenueCents,
          figures.previousWeeklyRevenueCents,
        )
      : weekOverWeekTenths(
          figures.weeklyRevenueCents,
          figures.previousWeeklyRevenueCents,
        )
    : null;
  const changeText =
    change === null
      ? null
      : isSample
        ? formatPercent(change)
        : formatPercentTenths(change);

  return (
    <>
      {figures ? (
        <OverviewSection
          testID="section-week"
          title={`Semana passada (${formatIsoDayMonth(figures.week.start)} a ${formatIsoDayMonth(figures.week.end)})`}
        >
          <IndicatorCard
            testID="card-revenue"
            title="Faturamento da semana"
            value={formatCurrency(figures.weeklyRevenueCents)}
            detail={
              changeText === null
                ? NOTHING_TO_COMPARE
                : `${changeText} vs. semana anterior`
            }
            isSample={isSample}
          />
          <IndicatorCard
            testID="card-comparison"
            title="Comparação com a semana anterior"
            value={changeText ?? "—"}
            detail={
              changeText === null
                ? NOTHING_TO_COMPARE
                : `${formatCurrency(figures.previousWeeklyRevenueCents)} na semana anterior`
            }
            isSample={isSample}
          />
        </OverviewSection>
      ) : null}
      <OverviewSection testID="section-today" title="Hoje">
        {figures ? (
          <IndicatorCard
            testID="card-late"
            title="Clientes em atraso"
            value={String(figures.lateCustomers.count)}
            detail={
              figures.lateCustomers.count === 0
                ? "nenhum título vencido"
                : `${formatCurrency(figures.lateCustomers.overdueCents)} vencidos`
            }
            isSample={isSample}
          />
        ) : null}
        {children}
      </OverviewSection>
    </>
  );
}
