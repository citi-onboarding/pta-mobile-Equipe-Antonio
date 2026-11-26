import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useIsOnline } from "@/shared/hooks";
import { formatCurrency, formatDayMonth } from "@/shared/utils";

import { getSampleOverview } from "../sample-data";
import type { ManagerOverview } from "../types";
import { describeUpdateTime } from "../update-time";
import { formatPercent, weekOverWeekPercent } from "../week-comparison";
import { IndicatorCard } from "./indicator-card";
import { OfflineNotice } from "./offline-notice";
import { OverviewSection } from "./overview-section";

export type ManagerHomeScreenProps = {
  overview?: ManagerOverview;
};

const NOTHING_TO_COMPARE = "sem semana anterior para comparar";

const TODAY = "Situação de hoje";

/**
 * The sales manager's home (US-016): the four indicators, in the order the
 * DocuData task lists them, and when they were obtained. The revenue
 * indicators describe the last closed week and say which one, in the section
 * "Semana passada"; the customer indicators describe today, in the section
 * "Hoje" below it (design decision D8).
 *
 * Without data it shows the sample numbers. They are created once, when the
 * screen first appears, and kept: creating them on every render would move
 * "atualizado às" forward whenever anything redraws the screen, claiming
 * fresh numbers that were not refreshed (design decision D4).
 *
 * When the phone has no connection, a notice says so above the title and the
 * rest of the screen stays: the numbers and their time are the last ones
 * loaded (US-016). While the state is unknown, nothing is shown.
 *
 * The screen only draws; the numbers and their rules come from
 * `sample-data.ts`, `week-comparison.ts` and `update-time.ts`.
 */
export function ManagerHomeScreen({ overview }: ManagerHomeScreenProps) {
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const [sample] = useState(() => getSampleOverview());
  const {
    weeklyRevenueCents,
    previousWeeklyRevenueCents,
    weekStart,
    weekEnd,
    lateCustomers,
    riskCustomers,
    updatedAt,
    isSample,
  } = overview ?? sample;

  const change = weekOverWeekPercent(
    weeklyRevenueCents,
    previousWeeklyRevenueCents,
  );
  const changeText = change === null ? null : formatPercent(change);
  const lastWeek = `Semana passada (seg a dom), de ${formatDayMonth(weekStart)} a ${formatDayMonth(weekEnd)}`;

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
      {isOnline === false ? <OfflineNotice /> : null}
      <Text
        accessibilityRole="header"
        className="font-semibold text-2xl text-ink"
      >
        Visão geral
      </Text>
      <OverviewSection testID="section-week" title="Semana passada">
        <IndicatorCard
          testID="card-revenue"
          title="Faturamento da semana"
          period={lastWeek}
          value={formatCurrency(weeklyRevenueCents)}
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
          period={lastWeek}
          value={changeText ?? "—"}
          detail={
            changeText === null
              ? NOTHING_TO_COMPARE
              : `${formatCurrency(previousWeeklyRevenueCents)} na semana anterior`
          }
          isSample={isSample}
        />
      </OverviewSection>
      <OverviewSection testID="section-today" title="Hoje">
        <IndicatorCard
          testID="card-late"
          title="Clientes em atraso"
          period={TODAY}
          value={String(lateCustomers.count)}
          detail={
            lateCustomers.count === 0
              ? "nenhum título vencido"
              : `${formatCurrency(lateCustomers.overdueCents)} vencidos`
          }
          isSample={isSample}
        />
        <IndicatorCard
          testID="card-risk"
          title="Clientes em risco"
          period={TODAY}
          value={`${riskCustomers.high} alto · ${riskCustomers.medium} médio`}
          isSample={isSample}
        />
      </OverviewSection>
      <Text className="text-center font-sans text-sm text-ink">
        {describeUpdateTime(updatedAt, new Date())}
      </Text>
    </ScrollView>
  );
}
