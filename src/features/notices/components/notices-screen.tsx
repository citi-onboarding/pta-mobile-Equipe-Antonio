import { useEffect } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  FlatList,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, StatusIcon } from "@/shared/components";
import { describeUpdateTime } from "@/shared/utils";
import { useTokens } from "@/styles/tokens";

import { useNotices } from "../hooks/use-notices";
import type { Notice, NoticesSource } from "../types";
import { NoticeRow } from "./notice-row";

export type NoticesScreenProps = {
  source?: NoticesSource;
  onBack: () => void;
};

const LOADING = "Carregando avisos…";
const OFFLINE = "Conecte-se para ver os avisos";
const ERROR = "Não foi possível carregar os avisos.";
const BACK_LABEL = "Voltar para a tela inicial";
const SAMPLE_NOTICE = "dados de exemplo";
const problemNotice = (count: number) =>
  count === 1
    ? "1 aviso com problema não aparece"
    : `${count} avisos com problema não aparecem`;
const noticeCount = (count: number) =>
  count === 1 ? "1 aviso" : `${count} avisos`;

function Caution({ text }: { text: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <StatusIcon tone="warn" />
      <Text className="shrink font-medium text-sm text-warn">{text}</Text>
    </View>
  );
}

function ReadError({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="gap-3">
      <View
        accessible
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        className="flex-row items-start gap-2 rounded-lg bg-warn-bg p-4"
      >
        <StatusIcon tone="warn" />
        <Text className="min-w-0 flex-1 font-sans text-base text-warn">
          {ERROR}
        </Text>
      </View>
      <Button
        label="Tentar novamente"
        accessibilityLabel="Tentar novamente"
        accessibilityHint="Carrega a lista de avisos outra vez"
        onPress={onRetry}
      />
    </View>
  );
}

function OfflineNotice() {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(OFFLINE);
  }, []);

  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={OFFLINE}
      className="flex-row items-start gap-2 rounded-lg bg-warn-bg p-4"
    >
      <StatusIcon tone="warn" />
      <Text className="min-w-0 flex-1 font-medium text-base text-warn">
        {OFFLINE}
      </Text>
    </View>
  );
}

export function NoticesScreen({ source, onBack }: NoticesScreenProps) {
  const insets = useSafeAreaInsets();
  const { azul } = useTokens();
  const { state, now, retry } = useNotices({
    source,
    reuseSharedReading: true,
  });
  const loading = state.status === "loading";
  const offline = state.status === "offline";

  useEffect(() => {
    if (loading) AccessibilityInfo.announceForAccessibility(LOADING);
  }, [loading]);

  useEffect(() => {
    if (state.status === "success") {
      AccessibilityInfo.announceForAccessibility(
        noticeCount(state.notices.length),
      );
    }
  }, [state]);

  const header = (
    <View className="gap-3">
      <View className="self-start">
        <Button
          label="Voltar"
          accessibilityLabel={BACK_LABEL}
          variant="ghost"
          onPress={onBack}
        />
      </View>
      <Text
        accessibilityRole="header"
        className="font-display text-2xl text-ink"
      >
        Avisos
      </Text>
      {loading ? (
        <ActivityIndicator accessibilityLabel={LOADING} color={azul} />
      ) : null}
      {offline ? <OfflineNotice /> : null}
      {state.status === "error" ? <ReadError onRetry={retry} /> : null}
      {state.status === "success" ? (
        <>
          <Text className="font-medium text-sm text-ink-muted">
            {describeUpdateTime(state.fetchedAt, now)}
          </Text>
          {state.isSample ? <Caution text={SAMPLE_NOTICE} /> : null}
          {state.rejected > 0 ? (
            <Caution text={problemNotice(state.rejected)} />
          ) : null}
        </>
      ) : null}
    </View>
  );

  return (
    <FlatList<Notice>
      testID="notices"
      className="flex-1 bg-surface"
      contentContainerClassName="gap-3 px-4"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
      }}
      data={state.status === "success" ? state.notices : []}
      keyExtractor={(notice, index) => `${notice.kind}-${index}`}
      renderItem={({ item }) => <NoticeRow notice={item} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        state.status === "success" && state.notices.length === 0 ? (
          <Text className="font-sans text-base text-ink">
            Nenhum aviso agora
          </Text>
        ) : undefined
      }
    />
  );
}
