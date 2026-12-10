import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { GrowBar } from "@/shared/components";
import { ExampleNotice } from "@/shared/components/manager-page";

import type { WeeklyAgendaState } from "../hooks/use-weekly-agenda";
import type { AgendaSubject } from "../sample-data";
import { AgendaCard } from "./agenda-card";
import { MessagePreview } from "./message-preview";

const ORDER_RULE =
  "Primeiro, prazos que vencem nos próximos 7 dias. Depois, os clientes fora do ritmo que mais faturaram em 12 meses. Por fim, o maior valor vencido há mais de 30 dias. Regra provisória: a ordem final é decisão da DistriLux.";

export function WeeklyAgenda({
  agenda,
  preview = false,
}: {
  agenda: WeeklyAgendaState;
  /** Shows the content without its actions. */
  preview?: boolean;
}) {
  const { subjects, handledAt, handledCount, openCount } = agenda;
  const [showRule, setShowRule] = useState(false);
  const [talkingAbout, setTalkingAbout] = useState<AgendaSubject>();

  return (
    <View testID="weekly-agenda" className="gap-3">
      <ExampleNotice />
      <View className="gap-1.5">
        <Text className="font-medium text-sm text-ink-muted">
          {handledCount} de {subjects.length} tratados
        </Text>
        <View className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
          <GrowBar
            className="h-full rounded-full bg-ok"
            style={{
              width: `${(handledCount / subjects.length) * 100}%`,
              height: "100%",
            }}
          />
        </View>
        {preview ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showRule }}
            onPress={() => setShowRule(!showRule)}
            className="min-h-11 justify-center self-start"
          >
            <Text className="font-semibold text-sm text-azul">
              Por que nesta ordem?
            </Text>
          </Pressable>
        )}
        {showRule ? (
          <View className="rounded-md bg-surface-alt px-3.5 py-3">
            <Text className="font-sans text-sm leading-5 text-ink">
              {ORDER_RULE}
            </Text>
          </View>
        ) : null}
      </View>
      {openCount === 0 ? (
        <View className="gap-0.5 rounded-lg bg-ok-bg p-4">
          <Text className="font-display text-[17px] text-ok">Pauta em dia</Text>
          <Text className="font-sans text-sm leading-5 text-ok">
            Você tratou os {subjects.length} assuntos desta demonstração.
          </Text>
        </View>
      ) : null}
      {subjects.map((subject, index) => (
        <AgendaCard
          key={subject.id}
          subject={subject}
          position={index + 1}
          preview={preview}
          handledAt={handledAt[subject.id]}
          onTalk={() => setTalkingAbout(subject)}
          onHandle={() => agenda.handle(subject.id)}
          onUndo={() => agenda.undo(subject.id)}
        />
      ))}
      {talkingAbout ? (
        <MessagePreview
          subject={talkingAbout}
          onClose={() => setTalkingAbout(undefined)}
        />
      ) : null}
    </View>
  );
}
