import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskSource } from "../types";
import { ChurnRiskRow } from "./churn-risk-row";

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

/** Counts line up digit by digit (citi-distrilux-design, quantities). */
const styles = StyleSheet.create({
  numbers: { fontVariant: ["tabular-nums"] },
});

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
        className="rounded-lg bg-warning-soft p-4"
      >
        <Text className="font-sans text-base text-warning-strong">{ERROR}</Text>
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
  const { state, retry } = useChurnRisk(source);

  return (
    <ScrollView
      testID="churn-risk"
      className="flex-1 bg-background"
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
        className="font-semibold text-2xl text-ink"
      >
        Clientes em risco
      </Text>

      {state.status === "loading" ? (
        <ActivityIndicator accessibilityLabel={LOADING} />
      ) : null}

      {state.status === "error" ? <ReadError onRetry={retry} /> : null}

      {state.status === "success" ? (
        <>
          <Text
            className="font-medium text-base text-ink"
            style={styles.numbers}
          >
            {`${state.counts.high} alto · ${state.counts.medium} médio`}
          </Text>
          {state.isSample ? (
            <Text className="font-sans text-xs text-warning">
              {SAMPLE_NOTICE}
            </Text>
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
