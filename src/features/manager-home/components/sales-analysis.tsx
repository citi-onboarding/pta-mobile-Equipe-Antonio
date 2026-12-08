import { Pressable, Text, View } from "react-native";

import { Copy } from "@/shared/components/manager-page";
import { formatCurrency } from "@/shared/utils";

import { formatIsoDayMonth } from "../closed-week";
import type { ManagerOverview } from "../types";
import { describeWeekChange, signedWeekChange } from "../week-comparison";
import { SalesFilter } from "./sales-filter";
import { DECORATIVE } from "./decorative";

type SalesRow = {
  name: string;
  totalCents: number;
  previousTotalCents: number;
};

type GroupingKey = "seller" | "state";

/** The portal has no seller-by-state crossing, so only one can be chosen. */
export type SalesSelection = { grouping: GroupingKey; name: string } | null;

const fromLargest = (a: SalesRow, b: SalesRow) => b.totalCents - a.totalCents;

/** The design's colors: green when it held or rose, amber when it fell. */
function changeColor(currentCents: number, previousCents: number) {
  if (previousCents <= 0) return "text-ink-muted";
  return currentCents >= previousCents ? "text-ok" : "text-warn";
}

export function SalesAnalysis({
  overview,
  selection,
  onSelect,
  preview = false,
}: {
  overview: ManagerOverview;
  selection: SalesSelection;
  onSelect: (selection: SalesSelection) => void;
  /** Shows the content without its filters. */
  preview?: boolean;
}) {
  const sellers: SalesRow[] = (overview.bySeller ?? [])
    .map(({ seller, ...amounts }) => ({ name: seller, ...amounts }))
    .sort(fromLargest);
  const states: SalesRow[] = (overview.byState ?? [])
    .map(({ state, ...amounts }) => ({ name: state, ...amounts }))
    .sort(fromLargest);
  const groupings = [
    {
      key: "seller",
      filter: "Vendedor",
      title: "Por vendedor",
      rows: sellers,
    },
    { key: "state", filter: "Estado", title: "Por estado", rows: states },
  ] as const;

  // A name that left the reading counts as no choice.
  const chosen = groupings
    .find(({ key }) => key === selection?.grouping)
    ?.rows.find(({ name }) => name === selection?.name);
  const chosenGrouping = chosen ? selection?.grouping : undefined;
  const unattributedCents =
    overview.weeklyRevenueCents -
    sellers.reduce((sum, { totalCents }) => sum + totalCents, 0);

  return (
    <View testID="sales-analysis" className="gap-3">
      {sellers.length || states.length ? (
        <>
          {preview ? null : (
            <View className="flex-row flex-wrap items-end gap-2.5">
              {groupings.map(({ key, filter, rows }) => (
                <SalesFilter
                  key={key}
                  label={filter}
                  options={rows.map(({ name }) => name)}
                  value={chosen && chosenGrouping === key ? chosen.name : null}
                  onChange={(name) =>
                    onSelect(name === null ? null : { grouping: key, name })
                  }
                />
              ))}
              {chosen ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onSelect(null)}
                  className="min-h-11 justify-center rounded-md border border-line-forte px-3.5"
                >
                  <Text className="font-display text-[13px] text-ink">
                    Limpar filtro
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
          {chosen ? <ChosenTotal row={chosen} overview={overview} /> : null}
          <Text className="font-sans text-[13px] text-ink-muted">
            Semana de {formatIsoDayMonth(overview.week.start)} a{" "}
            {formatIsoDayMonth(overview.week.end)} · contorno = semana anterior
          </Text>
          {groupings
            .filter(({ key }) => !chosenGrouping || key === chosenGrouping)
            .map(({ key, title, rows }) => (
              <Grouping
                key={key}
                title={title}
                testID={`${key}-row`}
                rows={chosen ? [chosen] : rows}
                scale={rows}
                isSample={overview.isSample}
              />
            ))}
          {chosen ? (
            <Copy>
              O portal não envia o cruzamento entre vendedor e estado.
            </Copy>
          ) : sellers.length && unattributedCents > 0 ? (
            <Copy>
              {formatCurrency(unattributedCents)} da semana não aparecem em
              nenhum vendedor.
            </Copy>
          ) : null}
        </>
      ) : (
        <Copy>Nenhum recorte disponível nesta leitura.</Copy>
      )}
    </View>
  );
}

const NO_COMPARISON = "sem comparação";

function ChosenTotal({
  row,
  overview,
}: {
  row: SalesRow;
  overview: ManagerOverview;
}) {
  return (
    <View testID="sales-total" accessibilityLiveRegion="polite">
      <Text className="font-display text-2xl text-ink">
        {formatCurrency(row.totalCents)}
      </Text>
      <Text
        className={`font-sans text-sm ${changeColor(row.totalCents, row.previousTotalCents)}`}
      >
        {describeWeekChange(row.totalCents, row.previousTotalCents, {
          wholePercent: overview.isSample,
        }) ?? NO_COMPARISON}
      </Text>
    </View>
  );
}

function Grouping({
  title,
  testID,
  rows,
  scale,
  isSample,
}: {
  title: string;
  testID: `${GroupingKey}-row`;
  rows: SalesRow[];
  /** All rows of the grouping, so a filtered bar keeps its size. */
  scale: SalesRow[];
  isSample: boolean;
}) {
  const largest = Math.max(
    1,
    ...scale.flatMap((row) => [row.totalCents, row.previousTotalCents]),
  );
  const width = (cents: number) =>
    `${(Math.max(0, cents) / largest) * 100}%` as const;

  if (!rows.length) return null;
  return (
    <View className="gap-3">
      <Text
        accessibilityRole="header"
        className="font-display text-base text-ink"
      >
        {title}
      </Text>
      {rows.map((row) => (
        <View key={row.name} testID={testID} className="gap-1.5">
          <View className="flex-row flex-wrap justify-between gap-x-2">
            <Text className="font-sans text-sm text-ink">{row.name}</Text>
            <View className="flex-row gap-1.5">
              <Text className="font-sans text-sm text-ink">
                {formatCurrency(row.totalCents)}
              </Text>
              <Text
                className={`font-sans text-sm ${changeColor(row.totalCents, row.previousTotalCents)}`}
              >
                {signedWeekChange(row.totalCents, row.previousTotalCents, {
                  wholePercent: isSample,
                }) ?? NO_COMPARISON}
              </Text>
            </View>
          </View>
          {/* The amounts above say what the bars draw. */}
          <View {...DECORATIVE} className="h-3">
            {row.previousTotalCents > 0 ? (
              <View
                className="absolute left-0 top-0 h-3 rounded border border-dashed border-line-forte"
                style={{ width: width(row.previousTotalCents) }}
              />
            ) : null}
            <View
              className="absolute left-0 top-0.5 h-2 rounded-sm bg-energia"
              style={{ width: width(row.totalCents) }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}
