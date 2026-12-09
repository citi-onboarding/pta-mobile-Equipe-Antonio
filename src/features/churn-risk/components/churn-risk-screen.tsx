import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  FlatList,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, SegmentedControl, StatusIcon } from "@/shared/components";
import { FilterGroup } from "@/shared/components/manager-page";
import { PageBackground } from "@/shared/components/page-background";
import { formatCalendarDate } from "@/shared/utils";
import { useTokens } from "@/styles/tokens";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskSource, ListedRecord } from "../types";
import { ChurnRiskRow } from "./churn-risk-row";
import {
  groupBySeller,
  SellerGroup,
  type SellerGroupData,
} from "./seller-group";
import { typography } from "./typography";

export type ChurnRiskScreenProps = {
  /** Where the records come from; the local samples by default. */
  source?: ChurnRiskSource;
  /** The manager asked to go back to the home screen. */
  onBack: () => void;
  onOpenExample?: (id: string) => void;
};

type ListItem =
  | { kind: "group"; group: SellerGroupData }
  | { kind: "record"; record: ListedRecord };

const LOADING = "Carregando clientes em risco…";
const EMPTY = "Nenhum cliente em risco agora";
const ERROR = "Não foi possível carregar os clientes em risco.";
const SAMPLE_NOTICE = "dados de exemplo";
const BACK = { label: "Voltar", spoken: "Voltar para a tela inicial" };
/** Says how many records failed the check and stay out of the list. */
const problemNotice = (count: number) =>
  count === 1
    ? "1 registro com problema não aparece"
    : `${count} registros com problema não aparecem`;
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

/** A caution line: icon and text, so the status is not told by color alone. */
function Caution({ text }: { text: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <StatusIcon tone="warn" />
      <Text className="shrink font-medium text-sm text-warn">{text}</Text>
    </View>
  );
}

/**
 * The manager's list of customers at high or medium churn risk (US-016 AC 2).
 * It renders the state of the read and forwards the back and retry intents;
 * reading, checking, selecting and counting live in `useChurnRisk` and the
 * source. Rows are drawn as they are needed, so a real portfolio stays light.
 */
export function ChurnRiskScreen({
  source,
  onBack,
  onOpenExample,
}: ChurnRiskScreenProps) {
  const insets = useSafeAreaInsets();
  const { azul } = useTokens();
  const { state, retry } = useChurnRisk(source);
  const loading = state.status === "loading";
  const [band, setBand] = useState("Todas");
  const [seller, setSeller] = useState("Todos");
  const [grouping, setGrouping] = useState("Por vendedor");
  const records = state.status === "success" ? state.records : [];
  const interactive =
    !!onOpenExample && state.status === "success" && state.isSample;
  const visible = interactive
    ? records.filter(
        (record) =>
          (band === "Todas" ||
            (band === "Alto"
              ? record.band === "high"
              : record.band === "medium")) &&
          (seller === "Todos" || seller === record.seller.name),
      )
    : records;

  const grouped = interactive && grouping === "Por vendedor";
  const items: ListItem[] = grouped
    ? groupBySeller(visible).map((group) => ({ kind: "group", group }))
    : visible.map((record) => ({ kind: "record", record }));

  // An indicator alone is not announced by TalkBack or VoiceOver, so each
  // read that starts, on opening or on retry, is said once, as the overview
  // says its error.
  useEffect(() => {
    if (loading) AccessibilityInfo.announceForAccessibility(LOADING);
  }, [loading]);

  const header = (
    <View className="gap-3">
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

      {loading ? (
        <ActivityIndicator accessibilityLabel={LOADING} color={azul} />
      ) : null}

      {state.status === "error" ? <ReadError onRetry={retry} /> : null}

      {state.status === "success" ? (
        <>
          <Text
            testID={interactive ? "risk-summary" : undefined}
            className={
              interactive
                ? "font-sans text-base leading-5 text-ink-muted"
                : "font-medium text-base text-ink"
            }
            style={typography.numbers}
          >
            {interactive
              ? `${state.counts.high + state.counts.medium} clientes · ${state.counts.high} alto · ${state.counts.medium} médio · calculado em ${formatCalendarDate(records[0]?.calculatedOn ?? "")} por regra provisória`
              : `${state.counts.high} alto · ${state.counts.medium} médio`}
          </Text>
          {state.isSample ? <Caution text={SAMPLE_NOTICE} /> : null}
          {interactive ? (
            <>
              <SegmentedControl
                testID="band-segments"
                label="Faixa de risco"
                choices={["Todas", "Alto", "Médio"]}
                value={band}
                onChange={setBand}
              />
              <FilterGroup
                label="Vendedor"
                choices={[
                  "Todos",
                  ...new Set(records.map((record) => record.seller.name)),
                ]}
                value={seller}
                onChange={setSeller}
              />
              <SegmentedControl
                label="Agrupar"
                choices={["Por vendedor", "Todos"]}
                value={grouping}
                onChange={setGrouping}
              />
            </>
          ) : null}
          {state.rejected > 0 ? (
            <Caution text={problemNotice(state.rejected)} />
          ) : null}
        </>
      ) : null}
    </View>
  );

  return (
    <PageBackground>
      <FlatList<ListItem>
        testID="churn-risk"
        className="flex-1"
        contentContainerClassName="gap-3 px-4"
        style={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
        }}
        data={items}
        keyExtractor={(item) =>
          item.kind === "group" ? item.group.seller : item.record.customer.id
        }
        renderItem={({ item }) =>
          item.kind === "group" ? (
            <SellerGroup group={item.group} onOpenExample={onOpenExample} />
          ) : (
            <View className="gap-1">
              <ChurnRiskRow record={item.record} />
              {interactive ? (
                <Button
                  label="Ver ficha"
                  accessibilityLabel={`Ver ficha de ${item.record.customer.name}`}
                  variant="ghost"
                  onPress={() => onOpenExample?.(item.record.customer.id)}
                />
              ) : null}
            </View>
          )
        }
        ListHeaderComponent={header}
        ListEmptyComponent={
          state.status === "success" ? (
            <Text className="font-sans text-base text-ink">
              {records.length && interactive
                ? "Nenhum cliente com esse filtro."
                : EMPTY}
            </Text>
          ) : undefined
        }
      />
    </PageBackground>
  );
}
