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

/**
 * The seller and the state chosen, either or both. A filter left null means
 * all of them, so each one narrows the other when the portal sends the
 * revenue of every seller in every state.
 */
export type SalesSelection = { seller: string | null; state: string | null };
export const NO_SELECTION: SalesSelection = { seller: null, state: null };

const fromLargest = (a: SalesRow, b: SalesRow) => b.totalCents - a.totalCents;

/**
 * Every name the reading mentions gets a row: one that only appears in the
 * crossing is added with the sum of its crossing amounts, so no seller or
 * state is missing from the filters.
 */
function completeRows(rows: SalesRow[], crossed?: SalesRow[]): SalesRow[] {
  const all = new Map(rows.map((row) => [row.name, row]));
  for (const { name, totalCents, previousTotalCents } of crossed ?? []) {
    const known = all.get(name);
    if (!known) {
      all.set(name, { name, totalCents, previousTotalCents });
    } else if (!rows.includes(known)) {
      all.set(name, {
        name,
        totalCents: known.totalCents + totalCents,
        previousTotalCents: known.previousTotalCents + previousTotalCents,
      });
    }
  }
  return [...all.values()];
}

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
  const crossing = overview.bySellerAndState?.length
    ? overview.bySellerAndState
    : null;
  const sellers = completeRows(
    (overview.bySeller ?? []).map(({ seller, ...amounts }) => ({
      name: seller,
      ...amounts,
    })),
    crossing?.map(({ seller: name, ...amounts }) => ({ name, ...amounts })),
  ).sort(fromLargest);
  const states = completeRows(
    (overview.byState ?? []).map(({ state, ...amounts }) => ({
      name: state,
      ...amounts,
    })),
    crossing?.map(({ state: name, ...amounts }) => ({ name, ...amounts })),
  ).sort(fromLargest);

  // A name that left the reading counts as no choice.
  const seller = sellers.find(({ name }) => name === selection.seller);
  const state = states.find(({ name }) => name === selection.state);
  const pair =
    crossing &&
    seller &&
    state &&
    crossing.find(
      (row) => row.seller === seller.name && row.state === state.name,
    );

  // The rows each grouping shows and the figure that heads the analysis.
  let shownSellers = sellers;
  let shownStates = states;
  let head: SalesRow | undefined;
  if (crossing && seller && state) {
    const row = pair
      ? {
          totalCents: pair.totalCents,
          previousTotalCents: pair.previousTotalCents,
        }
      : { totalCents: 0, previousTotalCents: 0 };
    head = { name: "", ...row };
    shownSellers = [{ name: seller.name, ...row }];
    shownStates = [{ name: state.name, ...row }];
  } else if (crossing && seller) {
    head = seller;
    shownSellers = [seller];
    shownStates = crossing
      .filter((row) => row.seller === seller.name)
      .map(({ state: name, totalCents, previousTotalCents }) => ({
        name,
        totalCents,
        previousTotalCents,
      }))
      .sort(fromLargest);
  } else if (crossing && state) {
    head = state;
    shownStates = [state];
    shownSellers = crossing
      .filter((row) => row.state === state.name)
      .map(({ seller: name, totalCents, previousTotalCents }) => ({
        name,
        totalCents,
        previousTotalCents,
      }))
      .sort(fromLargest);
  } else if (seller || state) {
    // No crossing: the cuts stay apart and the last one chosen stands alone.
    head = seller ?? state;
    shownSellers = seller ? [seller] : [];
    shownStates = state && !seller ? [state] : [];
  }
  const chosenName = [
    seller?.name ?? "todos os vendedores",
    state?.name ?? "todos os estados",
  ];
  const hasChoice = Boolean(seller || state);
  const unattributedCents =
    overview.weeklyRevenueCents -
    sellers.reduce((sum, { totalCents }) => sum + totalCents, 0);

  /** Offers only what still sells together with the other filter. */
  const sellerOptions = sellers
    .filter(
      ({ name }) =>
        !crossing ||
        !state ||
        crossing.some((row) => row.seller === name && row.state === state.name),
    )
    .map(({ name }) => name);
  const stateOptions = states
    .filter(
      ({ name }) =>
        !crossing ||
        !seller ||
        crossing.some(
          (row) => row.state === name && row.seller === seller.name,
        ),
    )
    .map(({ name }) => name)
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  function choose(next: Partial<SalesSelection>) {
    const merged = { ...NO_SELECTION, ...selection, ...next };
    // Without the crossing, a new choice replaces the other filter.
    onSelect(
      crossing
        ? merged
        : "seller" in next && next.seller
          ? { seller: next.seller, state: null }
          : "state" in next && next.state
            ? { seller: null, state: next.state }
            : merged,
    );
  }

  return (
    <View testID="sales-analysis" className="gap-3">
      {sellers.length || states.length ? (
        <>
          {preview ? null : (
            <View className="flex-row flex-wrap items-end gap-2.5">
              <SalesFilter
                label="Vendedor"
                options={sellerOptions}
                value={seller?.name ?? null}
                onChange={(name) => choose({ seller: name })}
              />
              <SalesFilter
                label="Estado"
                options={stateOptions}
                value={state?.name ?? null}
                onChange={(name) => choose({ state: name })}
              />
              {hasChoice ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onSelect(NO_SELECTION)}
                  className="min-h-11 justify-center rounded-md border border-line-forte px-3.5"
                >
                  <Text className="font-display text-[13px] text-ink">
                    Limpar filtro
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
          {head ? (
            <ChosenTotal
              row={head}
              overview={overview}
              caption={crossing ? chosenName.join(" · ") : undefined}
            />
          ) : null}
          <Text className="font-sans text-[13px] text-ink-muted">
            Semana de {formatIsoDayMonth(overview.week.start)} a{" "}
            {formatIsoDayMonth(overview.week.end)} · contorno = semana anterior
          </Text>
          <Grouping
            title="Por vendedor"
            testID="seller-row"
            rows={shownSellers}
            isSample={overview.isSample}
          />
          <Grouping
            title="Por estado"
            testID="state-row"
            rows={shownStates}
            isSample={overview.isSample}
          />
          {hasChoice && !crossing ? (
            <Copy>
              O portal não envia o cruzamento entre vendedor e estado.
            </Copy>
          ) : !hasChoice && sellers.length && unattributedCents > 0 ? (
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
  caption,
}: {
  row: SalesRow;
  overview: ManagerOverview;
  caption?: string;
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
      {caption ? (
        <Text className="font-sans text-[13px] text-ink-muted">{caption}</Text>
      ) : null}
    </View>
  );
}

function Grouping({
  title,
  testID,
  rows,
  isSample,
}: {
  title: string;
  testID: `${GroupingKey}-row`;
  rows: SalesRow[];
  isSample: boolean;
}) {
  const largest = Math.max(
    1,
    ...rows.flatMap((row) => [row.totalCents, row.previousTotalCents]),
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
