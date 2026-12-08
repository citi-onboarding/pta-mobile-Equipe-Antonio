import { useEffect } from "react";
import type { ReactNode } from "react";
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
import type { StoredFigures } from "@/services/storage/last-figures";

import { getSampleRiskCustomers } from "../sample-data";
import type { ManagerOverview } from "../types";
import { describeUpdateTime } from "@/shared/utils";
import { IndicatorCard } from "./indicator-card";
import { OfflineNotice } from "./offline-notice";
import { OverviewIndicators } from "./overview-indicators";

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
  noticesShortcut?: ReactNode;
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
  noticesShortcut,
}: ManagerHomeScreenProps) {
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const riskCustomers = overview?.riskCustomers ?? getSampleRiskCustomers();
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
      {storedFigures ? (
        <OfflineNotice fetchedAt={storedFigures.fetchedAt} />
      ) : isOnline === false && overview ? (
        <OfflineNotice />
      ) : null}
      {noticesShortcut}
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
      >
        {!storedFigures ? (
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
        ) : null}
      </OverviewIndicators>
      {overview ? (
        <Text className="text-center font-medium text-sm text-ink">
          {describeUpdateTime(overview.updatedAt, now ?? new Date())}
        </Text>
      ) : null}
    </ScrollView>
  );
}
