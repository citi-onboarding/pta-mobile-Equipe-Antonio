import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { Button, GrowBar, StatusIcon } from "@/shared/components";
import { ExampleNotice } from "@/shared/components/manager-page";

import { handledCount as describeHandled, shownOfTotal } from "../agenda";
import type { AgendaSubject } from "../agenda";
import type { WeeklyAgendaState } from "../hooks/use-weekly-agenda";
import { AgendaCard } from "./agenda-card";
import { MessagePreview } from "./message-preview";

const SAMPLE_ORDER_RULE =
  "Primeiro, prazos que vencem nos próximos 7 dias. Depois, os clientes fora do ritmo que mais faturaram em 12 meses. Por fim, o maior valor vencido há mais de 30 dias. Regra provisória: a ordem final é decisão da DistriLux.";

const ORDER_RULE =
  "A mesma ordem do portal. Primeiro, os contratos cujo prazo para avisar sobre a renovação já venceu. Depois, os clientes com dois sinais ligados, os prazos de aviso que estão perto de vencer e, por fim, os clientes em atraso. Em cada grupo, o atraso mais antigo vem antes e, depois dele, o prazo mais próximo. Aparecem os 5 mais urgentes.";

/** Loading, failure or no subjects. */
function AgendaState({
  agenda,
  preview,
  onRetry,
}: {
  agenda: WeeklyAgendaState;
  preview: boolean;
  onRetry?: () => void;
}) {
  if (agenda.status === "loading") {
    return (
      <View className="flex-row items-center gap-2 py-2">
        <ActivityIndicator />
        <Text
          accessibilityLiveRegion="polite"
          className="font-medium text-base text-ink-muted"
        >
          Carregando pautas…
        </Text>
      </View>
    );
  }
  if (agenda.status === "failed") {
    return (
      <View className="gap-3 rounded-lg bg-bad-bg p-4">
        <View className="flex-row items-center gap-2">
          <StatusIcon tone="bad" />
          <Text
            accessibilityRole="alert"
            className="shrink font-medium text-base text-bad"
          >
            Não foi possível montar as pautas.
          </Text>
        </View>
        {onRetry && !preview ? (
          <Button
            accessibilityLabel="Tentar de novo"
            label="Tentar de novo"
            variant="secondary"
            onPress={onRetry}
          />
        ) : null}
      </View>
    );
  }
  return (
    <Text className="font-sans text-[15px] leading-[22px] text-ink">
      Nenhum assunto pede a sua atenção agora.
    </Text>
  );
}

export function WeeklyAgenda({
  agenda,
  preview = false,
  onRetry,
}: {
  agenda: WeeklyAgendaState;
  /** Shows the content without its actions. */
  preview?: boolean;
  /** Reads the overview again when the agenda could not be built. */
  onRetry?: () => void;
}) {
  const { subjects, handledAt, handledCount, isSample } = agenda;
  const [showRule, setShowRule] = useState(false);
  const [talkingAbout, setTalkingAbout] = useState<AgendaSubject>();

  if (agenda.status !== "ready" || subjects.length === 0) {
    return (
      <View testID="weekly-agenda" className="gap-3">
        <AgendaState agenda={agenda} preview={preview} onRetry={onRetry} />
      </View>
    );
  }

  const beyond = shownOfTotal(subjects.length, agenda.total);

  return (
    <View testID="weekly-agenda" className="gap-3">
      {isSample ? <ExampleNotice /> : null}
      <View className="gap-1.5">
        {beyond ? (
          <Text className="font-medium text-sm text-ink-muted">{beyond}</Text>
        ) : null}
        <Text className="font-medium text-sm text-ink-muted">
          {describeHandled(handledCount, subjects.length)}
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
              {isSample ? SAMPLE_ORDER_RULE : ORDER_RULE}
            </Text>
          </View>
        ) : null}
      </View>
      {handledCount === subjects.length ? (
        <View className="gap-0.5 rounded-lg bg-ok-bg p-4">
          {/* Subjects beyond the listed ones are still open: only the
              listed ones were handled, so the agenda is not up to date. */}
          {agenda.openCount === 0 ? (
            <Text className="font-display text-[17px] text-ok">
              Pauta em dia
            </Text>
          ) : null}
          <Text className="font-sans text-sm leading-5 text-ok">
            {isSample
              ? `Você tratou os ${subjects.length} assuntos desta demonstração.`
              : `Você tratou ${subjects.length === 1 ? "o assunto listado" : `os ${subjects.length} assuntos listados`}.`}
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
      {talkingAbout?.seller && talkingAbout.message ? (
        <MessagePreview
          seller={talkingAbout.seller}
          message={talkingAbout.message}
          note={
            isSample
              ? "Demonstração: nada é enviado."
              : "O app não envia nada: repasse o texto ao vendedor."
          }
          onClose={() => setTalkingAbout(undefined)}
        />
      ) : null}
    </View>
  );
}
