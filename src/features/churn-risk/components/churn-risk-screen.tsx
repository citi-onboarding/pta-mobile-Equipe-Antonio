import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, StatusIcon } from "@/shared/components";
import { useTokens } from "@/styles/tokens";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskSource } from "../types";
import { ChurnRiskRow } from "./churn-risk-row";
import { typography } from "./typography";

export type ChurnRiskScreenProps = {
  /** Where the records come from; the local samples by default. */
  source?: ChurnRiskSource;
  /** The manager asked to go back to the home screen. */
  onBack: () => void;
};

const LOADING = "Carregando clientes em risco…";
const EMPTY = "Nenhum cliente em risco agora";
const ERROR = "Não foi possível carregar os clientes em risco.";
const SAMPLE_NOTICE = "dados de exemplo";
const BACK = { label: "Voltar", spoken: "Voltar para a tela inicial" };
/** The spoken name keeps the visible label, for voice control (WCAG 2.5.3). */
const RETRY = {
  label: "Tentar novamente",
  hint: "Carrega a lista de clientes em risco outra vez",
};

/**
 * The failed read: a plain-language message, announced as a polite alert,
 * and the retry action. No technical detail reaches the manager.
 */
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
        label={RETRY.label}
        accessibilityLabel={RETRY.label}
        accessibilityHint={RETRY.hint}
        onPress={onRetry}
      />
    </View>
  );
}

/**
 * The manager's list of customers at high or medium churn risk (US-016 AC 2).
 * It renders the state of the read and forwards the back and retry intents;
 * reading, selecting and counting live in `useChurnRisk`.
 */
export function ChurnRiskScreen({ source, onBack }: ChurnRiskScreenProps) {
  const insets = useSafeAreaInsets();
  const { azul } = useTokens();
  const { state, retry } = useChurnRisk(source);

  return (
    <ScrollView
      testID="churn-risk"
      className="flex-1 bg-surface"
      contentContainerClassName="gap-3 px-4"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <View className="self-start">
        <Button
          label={BACK.label}
          accessibilityLabel={BACK.spoken}
          variant="ghost"
          onPress={onBack}
        />
      </View>
      <Text
        accessibilityRole="header"
        className="font-display text-2xl text-ink"
      >
        Clientes em risco
      </Text>

      {state.status === "loading" ? (
        <ActivityIndicator accessibilityLabel={LOADING} color={azul} />
      ) : null}

      {state.status === "error" ? <ReadError onRetry={retry} /> : null}

      {state.status === "success" ? (
        <>
          <Text
            className="font-medium text-base text-ink"
            style={typography.numbers}
          >
            {`${state.counts.high} alto · ${state.counts.medium} médio`}
          </Text>
          {state.isSample ? (
            <View className="flex-row items-center gap-2">
              <StatusIcon tone="warn" />
              <Text className="shrink font-medium text-sm text-warn">
                {SAMPLE_NOTICE}
              </Text>
            </View>
          ) : null}
          {state.records.length === 0 ? (
            <Text className="font-sans text-base text-ink">{EMPTY}</Text>
          ) : (
            state.records.map((record) => (
              <ChurnRiskRow key={record.customer.id} record={record} />
            ))
          )}
        </>
      ) : null}
    </ScrollView>
  );
}
