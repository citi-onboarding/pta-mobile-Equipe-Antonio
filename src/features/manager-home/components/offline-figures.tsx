import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Logo } from "@/shared/components";

import { useOfflineFigures } from "../hooks/use-offline-figures";
import { RiskCard } from "./risk-card";
import { OfflineNotice } from "./offline-notice";
import { OverviewIndicators } from "./overview-indicators";

export function OfflineFigures({
  onRetry,
  fallback,
}: {
  onRetry: () => void;
  fallback: ReactNode;
}) {
  const figures = useOfflineFigures();
  const insets = useSafeAreaInsets();

  if (figures === undefined) return <View className="flex-1 bg-surface" />;
  if (figures === null) return fallback;

  return (
    <ScrollView
      testID="offline-figures"
      className="flex-1 bg-surface"
      contentContainerClassName="gap-3 px-4"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      <Logo width={144} />
      <OfflineNotice fetchedAt={figures.fetchedAt} />
      <OverviewIndicators figures={figures}>
        {figures.risk ? <RiskCard risk={figures.risk} /> : null}
      </OverviewIndicators>
      <Button
        accessibilityLabel="Tentar novamente"
        label="Tentar novamente"
        onPress={onRetry}
      />
    </ScrollView>
  );
}
