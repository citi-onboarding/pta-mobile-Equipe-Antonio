import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  View,
} from "react-native";

import type { WeeklyAgendaState } from "../hooks/use-weekly-agenda";
import type { ManagerOverview } from "../types";
import { OverdueBox } from "./overdue-box";
import {
  NO_SELECTION,
  SalesAnalysis,
  type SalesSelection,
} from "./sales-analysis";
import { BOX_GAP, BOX_WIDTH, ClosedBox, OpenBox } from "./week-box";
import { WeeklyAgenda } from "./weekly-agenda";

const BOXES = [
  { key: "agenda", title: "Pautas da semana" },
  { key: "sales", title: "Análise de vendas" },
  { key: "overdue", title: "Clientes em atraso" },
] as const;

export type BoxKey = (typeof BOXES)[number]["key"];

const STEP = BOX_WIDTH + BOX_GAP;

/** The week's three subjects as boxes, one swipe apart. */
export function WeekDetails({
  overview,
  agenda,
  openedBox,
  onOpen,
  onClose,
  onRetryAgenda,
}: {
  overview: ManagerOverview;
  agenda: WeeklyAgendaState;
  /** Reads the overview again when the agenda could not be built. */
  onRetryAgenda?: () => void;
  openedBox: BoxKey | null;
  onOpen: (key: BoxKey) => void;
  onClose: () => void;
}) {
  const rail = useRef<ScrollViewInstance>(null);
  const [inView, setInView] = useState(0);
  // Kept here so that closing the box does not lose the chosen filter.
  const [selection, setSelection] = useState<SalesSelection>(NO_SELECTION);
  const opened = BOXES.find(({ key }) => key === openedBox);

  const content = (key: BoxKey, preview: boolean) =>
    key === "agenda" ? (
      <WeeklyAgenda agenda={agenda} preview={preview} onRetry={onRetryAgenda} />
    ) : key === "sales" ? (
      <SalesAnalysis
        overview={overview}
        selection={selection}
        onSelect={setSelection}
        preview={preview}
      />
    ) : (
      <OverdueBox overview={overview} />
    );

  return (
    <View testID="week-details" className="gap-3">
      <View className="flex-row items-center gap-3">
        <Text
          accessibilityRole="header"
          className="font-display text-base text-ink"
        >
          Detalhes da semana
        </Text>
        <View className="h-px flex-1 bg-line-forte" />
      </View>
      <ScrollView
        ref={rail}
        testID="week-rail"
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={STEP}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const index = Math.round(nativeEvent.contentOffset.x / STEP);
          setInView(Math.min(BOXES.length - 1, Math.max(0, index)));
        }}
        className="-mx-4"
        contentContainerClassName="px-4"
        contentContainerStyle={{ gap: BOX_GAP }}
      >
        {BOXES.map(({ key, title }) => (
          <ClosedBox key={key} title={title} onOpen={() => onOpen(key)}>
            {content(key, true)}
          </ClosedBox>
        ))}
      </ScrollView>
      <View className="flex-row justify-center">
        {BOXES.map(({ key, title }, index) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={`Ver ${title}`}
            accessibilityState={{ selected: index === inView }}
            aria-selected={index === inView}
            onPress={() => {
              setInView(index);
              rail.current?.scrollTo({ x: index * STEP, animated: true });
            }}
            className="h-11 w-9 items-center justify-center"
          >
            <View
              className={`h-2 rounded-full ${
                index === inView ? "w-5 bg-azul" : "w-2 bg-line-forte"
              }`}
            />
          </Pressable>
        ))}
      </View>
      {opened ? (
        <OpenBox title={opened.title} onClose={onClose}>
          {content(opened.key, false)}
        </OpenBox>
      ) : null}
    </View>
  );
}
