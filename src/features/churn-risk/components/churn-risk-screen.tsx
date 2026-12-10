import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, SegmentedControl, StatusIcon } from "@/shared/components";
import { SelectField } from "@/shared/components/manager-page";
import { PageBackground } from "@/shared/components/page-background";
import { formatCalendarDate } from "@/shared/utils";
import { useTokens } from "@/styles/tokens";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskSource, ListedRecord } from "../types";
import { ChurnRiskRow } from "./churn-risk-row";
import { byRevenue, RevenueBlocks } from "./revenue-blocks";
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
  /** The signed-in manager; the message to a seller is signed with it. */
  managerName?: string;
};

type ListItem =
  | { kind: "group"; group: SellerGroupData }
  | { kind: "record"; record: ListedRecord };

const LOADING = "Carregando clientes em risco…";
const EMPTY = "Nenhum cliente em risco agora";
const ERROR = "Não foi possível carregar os clientes em risco.";
const OFFLINE = "Conecte-se para ver os clientes em risco";
const PROVISIONAL = "Nota provisória: dias sem comprar";
const SAMPLE_NOTICE = "dados de exemplo";
const BACK = { label: "Painel", spoken: "Voltar ao Painel" };
const ALL_SELLERS = "Todos os vendedores";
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

/** The one-line summary; the date and the rule note only when no portal summary says them. */
function summaryLine(
  counts: { high: number; medium: number },
  calculatedOn: string | undefined,
  withDate: boolean,
  hasRevenue: boolean,
) {
  const total = counts.high + counts.medium;
  const date =
    withDate && calculatedOn
      ? ` · calculado em ${formatCalendarDate(calculatedOn).slice(0, 5)} por regra provisória`
      : "";
  const order = hasRevenue
    ? ", do maior para o menor faturamento em 12 meses"
    : "";
  return `${total} ${total === 1 ? "cliente" : "clientes"} · ${counts.high} alto · ${counts.medium} médio${date}${order}`;
}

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

function OfflineNotice() {
  return (
    <View
      accessible
      accessibilityRole="alert"
      className="flex-row items-start gap-2 rounded-lg bg-warn-bg p-4"
    >
      <StatusIcon tone="warn" />
      <Text className="min-w-0 flex-1 font-sans text-base text-warn">
        {OFFLINE}
      </Text>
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
  managerName,
}: ChurnRiskScreenProps) {
  const insets = useSafeAreaInsets();
  const { azul } = useTokens();
  const { state, retry } = useChurnRisk(source);
  const loading = state.status === "loading";
  const [band, setBand] = useState("Todas");
  const [seller, setSeller] = useState(ALL_SELLERS);
  const [forwarded, setForwarded] = useState<ReadonlySet<string>>(new Set());
  const [grouping, setGrouping] = useState("Por vendedor");
  const records = state.status === "success" ? state.records : [];
  // The redesigned board serves every read, real or sample.
  const interactive = state.status === "success";
  // Only the sample customers have a record to open; real codes have none yet.
  const openCustomer =
    state.status === "success" && state.isSample ? onOpenExample : undefined;
  // Revenue is shown and sorted by only when the records carry it.
  const hasRevenue = records.some(
    (record) => record.revenue12mCents !== undefined,
  );
  const visible = interactive
    ? records.filter(
        (record) =>
          (band === "Todas" ||
            (band === "Alto"
              ? record.band === "high"
              : record.band === "medium")) &&
          (seller === ALL_SELLERS || seller === record.seller.name),
      )
    : records;
  const sorted = hasRevenue ? byRevenue(visible) : visible;

  const grouped = interactive && grouping === "Por vendedor";
  const items: ListItem[] = grouped
    ? groupBySeller(sorted).map((group) => ({ kind: "group", group }))
    : sorted.map((record) => ({ kind: "record", record }));

  // An indicator alone is not announced by TalkBack or VoiceOver, so each
  // read that starts, on opening or on retry, is said once, as the overview
  // says its error.
  useEffect(() => {
    if (state.status === "offline") {
      AccessibilityInfo.announceForAccessibility(OFFLINE);
    } else if (loading) {
      AccessibilityInfo.announceForAccessibility(LOADING);
    }
  }, [loading, state.status]);

  const header = (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={BACK.spoken}
        onPress={onBack}
        className="min-h-11 flex-row items-center gap-1 self-start rounded-md active:bg-surface-alt"
      >
        <Text aria-hidden className="font-display text-xl text-azul">
          ‹
        </Text>
        <Text className="font-display-semibold text-base text-azul">
          {BACK.label}
        </Text>
      </Pressable>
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
      {state.status === "offline" ? <OfflineNotice /> : null}

      {state.status === "success" ? (
        <>
          <Text
            testID="risk-summary"
            className="font-sans text-base leading-5 text-ink-muted"
            style={typography.numbers}
          >
            {summaryLine(
              state.counts,
              records[0]?.calculatedOn,
              !state.summary,
              hasRevenue,
            )}
          </Text>
          {state.summary ? (
            <Text
              className="font-medium text-sm text-ink-muted"
              style={typography.numbers}
            >
              {`calculado em ${formatCalendarDate(state.summary.scoredOn)}`}
            </Text>
          ) : null}
          {state.summary?.source === "days_rule" ? (
            <Caution text={PROVISIONAL} />
          ) : null}
          {state.isSample ? <Caution text={SAMPLE_NOTICE} /> : null}
          {interactive ? (
            <>
              {hasRevenue ? (
                <RevenueBlocks
                  records={byRevenue(records)}
                  forwarded={forwarded}
                />
              ) : null}
              <SegmentedControl
                testID="band-segments"
                label="Faixa de risco"
                choices={["Todas", "Alto", "Médio"]}
                value={band}
                onChange={setBand}
              />
              <SelectField
                label="Vendedor"
                options={[
                  ALL_SELLERS,
                  ...new Set(records.map((record) => record.seller.name)),
                ]}
                value={seller}
                onChange={setSeller}
              />
              <Text
                testID="visible-count"
                className="self-end font-sans text-sm text-ink-muted"
                style={typography.numbers}
              >
                {visible.length === 1
                  ? "1 cliente"
                  : `${visible.length} clientes`}
              </Text>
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
        initialNumToRender={20}
        keyExtractor={(item) =>
          item.kind === "group" ? item.group.seller : item.record.customer.id
        }
        renderItem={({ item }) =>
          item.kind === "group" ? (
            <SellerGroup
              group={item.group}
              onOpenExample={openCustomer}
              managerName={managerName}
              onForward={(ids) =>
                setForwarded((now) => new Set([...now, ...ids]))
              }
            />
          ) : (
            <View className="gap-1">
              <ChurnRiskRow record={item.record} />
              {openCustomer ? (
                <Button
                  label="Ver ficha"
                  accessibilityLabel={`Ver ficha de ${item.record.customer.name}`}
                  variant="ghost"
                  onPress={() => openCustomer(item.record.customer.id)}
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
