import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/shared/components";
import { useIsOnline } from "@/shared/hooks";
import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "../closed-week";
import { getSampleOverview } from "../sample-data";
import type { ManagerOverview } from "../types";
import { describeUpdateTime } from "../update-time";
import { formatPercent, weekOverWeekPercent } from "../week-comparison";
import { IndicatorCard } from "./indicator-card";
import { OfflineNotice } from "./offline-notice";
import { OverviewSection } from "./overview-section";

export type ManagerHomeScreenProps = {
  overview?: ManagerOverview;
  /** Opens the list of customers at risk; the route decides where it is. */
  onOpenRiskList?: () => void;
};

const NOTHING_TO_COMPARE = "sem semana anterior para comparar";

/**
 * The sales manager's home (US-016): the four indicators, in the order the
 * DocuData task lists them, and when they were obtained. The revenue
 * indicators describe the last closed week, under the title "Semana passada
 * (DD/MM a DD/MM)"; the customer indicators describe today, under the title
 * "Hoje" below it (design decision D8).
 *
 * Without data it shows the sample numbers. They are created once, when the
 * screen first appears, and kept: creating them on every render would move
 * "atualizado às" forward whenever anything redraws the screen, claiming
 * fresh numbers that were not refreshed (design decision D4).
 *
 * When the phone has no connection, a notice says so above the titles and the
 * rest of the screen stays: the numbers and their time are the last ones
 * loaded (US-016). While the state is unknown, nothing is shown.
 *
 * The screen only draws; the numbers and their rules come from
 * `sample-data.ts`, `closed-week.ts`, `week-comparison.ts` and
 * `update-time.ts`.
 */
export function ManagerHomeScreen({
  overview,
  onOpenRiskList,
}: ManagerHomeScreenProps) {
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const [sample] = useState(() => getSampleOverview());
  const {
    weeklyRevenueCents,
    previousWeeklyRevenueCents,
    week,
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
  const weekTitle = `Semana passada (${formatIsoDayMonth(week.start)} a ${formatIsoDayMonth(week.end)})`;

  return (
    <ScrollView
      testID="manager-home"
      className="flex-1 bg-surface"
      contentContainerClassName="gap-3 px-4"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <Logo width={144} />
      {isOnline === false ? <OfflineNotice /> : null}
      <OverviewSection testID="section-week" title={weekTitle}>
        <IndicatorCard
          testID="card-revenue"
          title="Faturamento da semana"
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
          value={`${riskCustomers.high} alto · ${riskCustomers.medium} médio`}
          isSample={isSample}
          onPress={onOpenRiskList}
          accessibilityHint={
            onOpenRiskList ? "abre a lista de clientes em risco" : undefined
          }
        />
      </OverviewSection>
      <Text className="text-center font-medium text-sm text-ink">
        {describeUpdateTime(updatedAt, new Date())}
      </Text>
    </ScrollView>
  );
}
