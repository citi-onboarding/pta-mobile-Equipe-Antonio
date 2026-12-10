import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, StatusIcon } from "@/shared/components";
import { PageBackground } from "@/shared/components/page-background";
import { useIsOnline } from "@/shared/hooks";
import type { StoredFigures } from "@/services/storage/last-figures";

import { useWeeklyAgenda } from "../hooks/use-weekly-agenda";
import { overdueAges } from "../overdue-ages";
import { getSampleRiskCustomers } from "../sample-data";
import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "../closed-week";
import {
  countCustomers,
  describeOpenSubjects,
  describeToday,
  describeWeeklySummary,
  greetingFor,
} from "../summary-text";
import type { ManagerOverview } from "../types";
import { describeUpdateTime } from "../update-time";
import { describeWeekChange } from "../week-comparison";
import { AgeBar } from "./age-bar";
import { IndicatorCard } from "./indicator-card";
import { OfflineNotice } from "./offline-notice";
import { OverviewIndicators } from "./overview-indicators";
import { RevenueHistory } from "./revenue-history";
import { RiskDots } from "./risk-dots";
import { SummaryPreview } from "./summary-preview";
import { SyncLine } from "./sync-line";
import { type BoxKey, WeekDetails } from "./week-details";

export type ManagerHomeScreenProps = {
  overview?: ManagerOverview;
  /** The day the update time is written against; today when left out. */
  now?: Date;
  storedFigures?: StoredFigures | null;
  loading?: boolean;
  refreshing?: boolean;
  error?: "load" | "refresh" | null;
  onRetry?: () => void;
  onRefresh?: () => void;
  onOpenRiskList?: () => void;
};

/** The screen renders a complete API pair and forwards user intent. */
export function ManagerHomeScreen({
  overview,
  now,
  storedFigures,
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
  const today = now ?? new Date();
  const [openedBox, setOpenedBox] = useState<BoxKey | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const agenda = useWeeklyAgenda();
  // Retained figures have no customer details, so there is nothing to list.
  const lateDetails =
    !storedFigures && overview?.lateCustomers.count
      ? overview.overdueDetails
      : undefined;
  const hasLateList = Boolean(lateDetails?.length);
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
    <PageBackground>
      <ScrollView
        testID="manager-home"
        className="flex-1"
        contentContainerClassName="gap-5 px-4"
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
        <View className="gap-1 py-2">
          <Text className="font-display-semibold text-[13px] uppercase tracking-widest text-azul">
            {describeToday(today)}
          </Text>
          <Text
            accessibilityRole="header"
            className="font-display-extrabold text-[30px] leading-[34px] text-ink"
          >
            {greetingFor(today)}
          </Text>
          {overview && !storedFigures ? (
            <Text
              testID="agenda-summary"
              className="font-sans text-[17px] leading-6 text-ink-muted"
            >
              {describeOpenSubjects(agenda.openCount)}
            </Text>
          ) : null}
        </View>
        {storedFigures ? (
          <OfflineNotice fetchedAt={storedFigures.fetchedAt} />
        ) : isOnline === false && overview ? (
          <OfflineNotice />
        ) : null}
        {loading && !overview && !storedFigures ? (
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
        <OverviewIndicators
          figures={overview ?? storedFigures ?? undefined}
          isSample={overview?.isSample}
          breakdowns={overview}
          onOpenLateList={
            hasLateList ? () => setOpenedBox("overdue") : undefined
          }
          lateAges={
            lateDetails?.length ? (
              <AgeBar
                testID="late-ages"
                ages={overdueAges(lateDetails)}
                className="mt-1.5 h-1.5"
              />
            ) : undefined
          }
          history={
            overview && !storedFigures
              ? ({ chosen, onChoose }) => (
                  <RevenueHistory
                    week={overview.week}
                    chosen={chosen}
                    onChoose={onChoose}
                  />
                )
              : undefined
          }
          onOpenSummary={
            overview && !storedFigures ? () => setSummaryOpen(true) : undefined
          }
        >
          {!storedFigures ? (
            <IndicatorCard
              testID="card-risk"
              title="Risco de perda"
              value={countCustomers(riskCustomers.high + riskCustomers.medium)}
              detail={`${riskCustomers.high} alto · ${riskCustomers.medium} médio`}
              chart={
                <RiskDots
                  high={riskCustomers.high}
                  medium={riskCustomers.medium}
                />
              }
              isSample
              action="Ver lista"
              onPress={onOpenRiskList}
              accessibilityHint={
                onOpenRiskList ? "abre a lista de clientes em risco" : undefined
              }
            />
          ) : null}
        </OverviewIndicators>
        {overview ? (
          <SyncLine
            text={describeUpdateTime(overview.updatedAt, today)}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        ) : null}
        {overview && !storedFigures ? (
          <WeekDetails
            overview={overview}
            agenda={agenda}
            openedBox={openedBox}
            onOpen={setOpenedBox}
            onClose={() => setOpenedBox(null)}
          />
        ) : null}
      </ScrollView>
      {summaryOpen && overview ? (
        <SummaryPreview
          message={describeWeeklySummary({
            period: `${formatIsoDayMonth(overview.week.start)} a ${formatIsoDayMonth(overview.week.end)}`,
            revenue: formatCurrency(overview.weeklyRevenueCents),
            comparison:
              describeWeekChange(
                overview.weeklyRevenueCents,
                overview.previousWeeklyRevenueCents,
                { wholePercent: overview.isSample },
              ) ?? "sem semana anterior para comparar",
            lateCount: overview.lateCustomers.count,
            overdue: formatCurrency(overview.lateCustomers.overdueCents),
          })}
          onClose={() => setSummaryOpen(false)}
        />
      ) : null}
    </PageBackground>
  );
}
