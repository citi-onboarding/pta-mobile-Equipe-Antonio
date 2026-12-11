import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { StatusChip } from "@/shared/components";

import type { AgendaSubject } from "../agenda";
import { DECORATIVE } from "./decorative";

const TONES = {
  talk: { button: "flex-1 border-azul", label: "text-azul" },
  handle: { button: "border-line-forte", label: "text-ink" },
};

function Action({
  tone,
  label,
  hint,
  onPress,
}: {
  tone: keyof typeof TONES;
  label: string;
  hint?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      onPress={onPress}
      className={`min-h-11 items-center justify-center rounded-md border px-3.5 active:bg-surface-alt ${TONES[tone].button}`}
    >
      <Text className={`font-display text-[15px] ${TONES[tone].label}`}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A small round mark that repeats what the text beside it already says. */
function Badge({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <View
      {...DECORATIVE}
      className={`items-center justify-center rounded-full ${className}`}
    >
      {children}
    </View>
  );
}

export function AgendaCard({
  subject,
  position,
  preview,
  handledAt,
  onTalk,
  onHandle,
  onUndo,
}: {
  subject: AgendaSubject;
  position: number;
  preview: boolean;
  /** Clock time of the mark; absent while the subject is open. */
  handledAt?: string;
  onTalk: () => void;
  onHandle: () => void;
  onUndo: () => void;
}) {
  const { signals, customer, seller, reasons } = subject;

  return (
    <View
      testID="agenda-subject"
      className={`gap-2.5 rounded-lg border bg-surface-raised p-4 ${
        handledAt ? "border-ok" : "border-line"
      }`}
    >
      <View className="flex-row items-center gap-1.5">
        <View className="shrink flex-row flex-wrap items-center gap-1.5">
          {signals.map(({ label, tone }) => (
            <StatusChip key={label} label={label} tone={tone} />
          ))}
          {signals.length > 1 ? (
            <Text className="font-sans text-[13px] text-ink-muted">
              {signals.length} sinais ligados
            </Text>
          ) : null}
        </View>
        <Badge className="ml-auto h-[26px] w-[26px] border border-line-forte">
          <Text className="font-display text-xs text-ink-muted">
            {position}
          </Text>
        </Badge>
      </View>
      <View className="flex-row items-start justify-between gap-3">
        <Text
          accessibilityRole="header"
          className="shrink font-display text-[17px] leading-[22px] text-ink"
        >
          {customer}
        </Text>
        {seller ? (
          <View className="flex-row items-center gap-1.5">
            <Badge className="h-[22px] w-[22px] bg-surface-alt">
              <Text className="font-display text-[11px] text-ink">
                {seller.charAt(0)}
              </Text>
            </Badge>
            <Text className="font-sans text-sm text-ink-muted">{seller}</Text>
          </View>
        ) : null}
      </View>
      {reasons.map(({ text, detail }) => (
        <View key={text} className="gap-1">
          <Text className="font-sans text-[15px] leading-[22px] text-ink">
            {text}
          </Text>
          {detail ? (
            <Text className="font-sans text-sm text-ink-muted">{detail}</Text>
          ) : null}
        </View>
      ))}
      {handledAt ? (
        <View className="min-h-11 flex-row items-center gap-2 rounded-md bg-ok-bg px-3">
          <Text className="flex-1 font-medium text-sm text-ok">
            Marcado como tratado · {handledAt}
          </Text>
          {preview ? null : (
            <Pressable
              accessibilityRole="button"
              onPress={onUndo}
              className="min-h-11 justify-center"
            >
              <Text className="font-semibold text-sm text-ink underline">
                Desfazer
              </Text>
            </Pressable>
          )}
        </View>
      ) : preview ? null : (
        <View className="flex-row gap-2">
          {seller && subject.message ? (
            <Action
              tone="talk"
              label={`Falar com ${seller}`}
              onPress={onTalk}
            />
          ) : null}
          <Action
            tone="handle"
            label="Já tratei"
            hint="A marcação vale somente enquanto o painel estiver aberto"
            onPress={onHandle}
          />
        </View>
      )}
    </View>
  );
}
