import { useEffect } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Logo, StatusIcon } from "@/shared/components";
import { useIsOnline } from "@/shared/hooks";
import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "../closed-week";
import { getSampleRiskCustomers } from "../sample-data";
import type { ManagerOverview } from "../types";
import { describeUpdateTime } from "../update-time";
import {
  formatPercent,
  formatPercentTenths,
  weekOverWeekPercent,
  weekOverWeekTenths,
} from "../week-comparison";
import { IndicatorCard } from "./indicator-card";
import { OfflineNotice } from "./offline-notice";
import { OverviewSection } from "./overview-section";

export type ManagerHomeScreenProps = {
  overview?: ManagerOverview;
  loading?: boolean;
  refreshing?: boolean;
  error?: "load" | "refresh" | null;
  onRetry?: () => void;
  onRefresh?: () => void;
  onOpenRiskList?: () => void;
};

const NOTHING_TO_COMPARE = "sem semana anterior para comparar";

/** The screen renders a complete API pair and forwards user intent. */
export function ManagerHomeScreen({
  overview,
  loading = false,
  refreshing = false,
  error,
  onRetry,
  onRefresh,
  onOpenRiskList,
}: ManagerHomeScreenProps) {
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const riskCustomers = overview?.riskCustomers ?? getSampleRiskCustomers();
  const change = overview
    ? overview.isSample
      ? weekOverWeekPercent(
          overview.weeklyRevenueCents,
          overview.previousWeeklyRevenueCents,
        )
      : weekOverWeekTenths(
          overview.weeklyRevenueCents,
          overview.previousWeeklyRevenueCents,
        )
    : null;
  const changeText =
    change === null
      ? null
      : overview?.isSample
        ? formatPercent(change)
        : formatPercentTenths(change);
  const weekTitle = overview
    ? `Semana passada (${formatIsoDayMonth(overview.week.start)} a ${formatIsoDayMonth(overview.week.end)})`
    : null;
  const errorText =
    error === "refresh"
      ? "Não foi possível atualizar os números"
      : error === "load"
        ? "Não foi possível carregar os números"
        : null;

  // A live region alone is not announced on Android (design D7), so TalkBack
  // and VoiceOver hear the error as the login screen does. Each new failure,
  // after a retry or refresh clears the error, is said again.
  useEffect(() => {
    if (errorText) AccessibilityInfo.announceForAccessibility(errorText);
  }, [errorText]);

  return (
    <ScrollView
      testID="manager-home"
      className="flex-1 bg-surface"
      contentContainerClassName="gap-3 px-4"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ) : undefined
      }
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <Logo width={144} />
      {isOnline === false && overview ? <OfflineNotice /> : null}
      {loading && !overview ? (
        <View className="flex-row items-center gap-2 py-4">
          <ActivityIndicator />
          <Text
            accessibilityLiveRegion="polite"
            className="font-medium text-base text-ink-muted"
          >
            Carregando números…
          </Text>
        </View>
      ) : null}
      {errorText ? (
        <View className="gap-3 rounded-lg bg-bad-bg p-4">
          <View className="flex-row items-center gap-2">
            <StatusIcon tone="bad" />
            <Text
              accessibilityRole="alert"
              className="font-medium text-base text-bad"
            >
              {errorText}
            </Text>
          </View>
          {onRetry ? (
            <Button
              accessibilityLabel="Tentar de novo"
              label="Tentar de novo"
              variant="secondary"
              onPress={onRetry}
            />
          ) : null}
        </View>
      ) : null}
      {overview && weekTitle ? (
        <OverviewSection testID="section-week" title={weekTitle}>
          <IndicatorCard
            testID="card-revenue"
            title="Faturamento da semana"
            value={formatCurrency(overview.weeklyRevenueCents)}
            detail={
              changeText === null
                ? NOTHING_TO_COMPARE
                : `${changeText} vs. semana anterior`
            }
            isSample={overview.isSample}
          />
          <IndicatorCard
            testID="card-comparison"
            title="Comparação com a semana anterior"
            value={changeText ?? "—"}
            detail={
              changeText === null
                ? NOTHING_TO_COMPARE
                : `${formatCurrency(overview.previousWeeklyRevenueCents)} na semana anterior`
            }
            isSample={overview.isSample}
          />
        </OverviewSection>
      ) : null}
      <OverviewSection testID="section-today" title="Hoje">
        {overview ? (
          <IndicatorCard
            testID="card-late"
            title="Clientes em atraso"
            value={String(overview.lateCustomers.count)}
            detail={
              overview.lateCustomers.count === 0
                ? "nenhum título vencido"
                : `${formatCurrency(overview.lateCustomers.overdueCents)} vencidos`
            }
            isSample={overview.isSample}
          />
        ) : null}
        <IndicatorCard
          testID="card-risk"
          title="Clientes em risco"
          value={`${riskCustomers.high} alto · ${riskCustomers.medium} médio`}
          isSample
          onPress={onOpenRiskList}
          accessibilityHint={
            onOpenRiskList ? "abre a lista de clientes em risco" : undefined
          }
        />
      </OverviewSection>
      {overview ? (
        <Text className="text-center font-medium text-sm text-ink">
          {describeUpdateTime(overview.updatedAt, new Date())}
        </Text>
      ) : null}
    </ScrollView>
  );
}
