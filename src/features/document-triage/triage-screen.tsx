import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button } from "@/shared/components";
import { ScanLoading } from "./scan-loading";
import {
  Copy,
  ExampleNotice,
  ManagerPage,
  Panel,
} from "@/shared/components/manager-page";

import {
  NO_CLIENT,
  triages,
  type TriageEntry,
  type TriageKind,
} from "./sample-data";

const file = triages[0].file;
const chipClass: Record<TriageKind, string> = {
  Pedido: "border-azul bg-surface-alt text-azul",
  Contrato: "border-azul bg-surface-alt text-azul",
  Outro: "border-azul bg-surface-alt text-azul",
  "Não lido": "border-warn bg-warn-bg text-warn",
  Falha: "border-bad bg-bad-bg text-bad",
};

function KindChip({ kind }: { kind: TriageKind }) {
  const [border, bg, text] = chipClass[kind].split(" ");
  return (
    <View
      className={`self-start rounded-full border px-2.5 py-0.5 ${border} ${bg}`}
    >
      <Text className={`font-display-semibold text-xs ${text}`}>{kind}</Text>
    </View>
  );
}

function Label({ children }: { children: string }) {
  return (
    <Text className="font-display-semibold text-xs text-ink-muted">
      {children}
    </Text>
  );
}

function TriageCard({
  entry,
  disabled,
  onOpen,
  onDownload,
}: {
  entry: TriageEntry;
  disabled: boolean;
  onOpen: () => void;
  onDownload: () => void;
}) {
  return (
    <View
      testID={`triage-${entry.id}`}
      className="gap-3 rounded-lg border border-line border-l-4 border-l-azul bg-surface-raised p-4"
    >
      <Text className="font-display-semibold text-base text-ink">
        {entry.file}
      </Text>
      <View className="flex-row gap-6">
        <View className="gap-0.5">
          <Label>Data</Label>
          <Text className="font-sans text-sm text-ink">{entry.date}</Text>
        </View>
        <View className="gap-1">
          <Label>Tipo</Label>
          <KindChip kind={entry.kind} />
        </View>
      </View>
      <View className="gap-0.5">
        <Label>Cliente</Label>
        <Text className="font-sans text-sm text-ink">
          {entry.client ?? NO_CLIENT}
        </Text>
      </View>
      {entry.result ? (
        <View className="flex-row gap-4">
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Ver resultado de ${entry.file}`}
            disabled={disabled}
            onPress={onOpen}
            className="min-h-11 justify-center"
          >
            <Text className="font-sans text-sm text-azul underline">
              Ver resultado
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Baixar PDF de ${entry.file}`}
            onPress={onDownload}
            className="min-h-11 justify-center"
          >
            <Text className="font-sans text-sm text-azul underline">
              Baixar PDF
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
const steps = [
  "Escaneando o documento…",
  "Identificando o tipo e o cliente…",
  "Montando o resultado…",
] as const;
const STEP_MS = 1_100;

export function TriageScreen() {
  const [selected, setSelected] = useState(false);
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState(false);
  const [openId, setOpenId] = useState(triages[0].id);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (step < 0 || step >= steps.length) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === steps.length) setResult(true);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [step]);
  const busy = step >= 0 && step < steps.length;
  const open = triages.find((entry) => entry.id === openId && entry.result);
  const download = () => setNotice("Demonstração. Nenhum PDF foi baixado.");
  return (
    <ManagerPage
      eyebrow="Documentos · leitura assistida"
      title="Triagem"
      description="Envie um PDF e veja que tipo de documento é, de qual cliente e como a IA chegou à conclusão."
    >
      <ExampleNotice>
        Demonstração: o arquivo escolhido não é enviado nem lido; o resultado é
        sempre o mesmo exemplo.
      </ExampleNotice>
      <View
        testID="ai-notice"
        className="border-l-4 border-l-azul bg-surface-alt px-3 py-2.5"
      >
        <Text className="font-sans text-sm leading-5 text-ink">
          O resultado é uma sugestão da IA. Nada foi gravado em pedido, contrato
          ou cliente.
        </Text>
      </View>
      {result ? (
        <>
          <Button
            label="Voltar para Triagem"
            variant="ghost"
            onPress={() => {
              setResult(false);
              setNotice("");
            }}
          />
          <Text
            accessibilityRole="header"
            className="font-display-extrabold text-2xl text-ink"
          >
            Resultado da triagem
          </Text>
          {open ? (
            <>
              <Panel>
                <Text
                  accessibilityRole="header"
                  className="font-display-extrabold text-2xl leading-8 text-ink"
                >
                  {open.kind} · {open.client ?? NO_CLIENT}
                </Text>
                <Copy>{open.file}</Copy>
                <Button
                  label="Baixar PDF"
                  variant="secondary"
                  onPress={download}
                />
              </Panel>
              <Panel title="Motivo">
                <Copy>{open.result?.reason}</Copy>
              </Panel>
              {open.result?.observation ? (
                <Panel title="Observações">
                  <Copy>{open.result.observation}</Copy>
                </Panel>
              ) : null}
              <Panel title="Passos da análise">
                {open.result?.steps.map((text, index) => (
                  <View key={text} className="flex-row items-center gap-3">
                    <View className="size-6 items-center justify-center rounded-full bg-azul">
                      <Text className="font-display-semibold text-xs text-white">
                        {index + 1}
                      </Text>
                    </View>
                    <Text className="flex-1 font-sans text-base text-ink">
                      {text}
                    </Text>
                  </View>
                ))}
              </Panel>
            </>
          ) : null}
        </>
      ) : busy ? (
        <>
          <ScanLoading fileName={file} durationMs={STEP_MS * steps.length} />
          <Text
            accessibilityLiveRegion="polite"
            className="text-center font-medium text-ink"
          >
            {steps[step]}
          </Text>
        </>
      ) : (
        <>
          <Panel title="Documento em PDF">
            <Copy>
              Demonstração. O app usa um PDF de exemplo local e apresenta um
              resultado fixo.
            </Copy>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                selected
                  ? "PDF de exemplo selecionado"
                  : "Selecionar PDF de exemplo"
              }
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              onPress={() => setSelected(true)}
              className="min-h-24 items-center justify-center gap-1 rounded-lg border-2 border-dashed border-line-forte px-4 py-4"
            >
              <Text className="text-center font-display text-base text-ink">
                Documento em PDF · Toque para escolher o arquivo
              </Text>
              <Text className="font-sans text-sm text-ink-muted">
                {selected ? file : "PDF de até 10 MB"}
              </Text>
            </Pressable>
            <Button
              label="Enviar"
              disabled={busy || !selected}
              onPress={() => {
                setNotice("");
                setOpenId(triages[0].id);
                setStep(0);
              }}
            />
          </Panel>
          <Text
            accessibilityRole="header"
            className="font-display-extrabold text-2xl text-ink"
          >
            Triagens anteriores
          </Text>
          {triages.map((entry) => (
            <TriageCard
              key={entry.id}
              entry={entry}
              disabled={busy}
              onOpen={() => {
                setOpenId(entry.id);
                setResult(true);
              }}
              onDownload={download}
            />
          ))}
        </>
      )}
      {notice ? (
        <Text accessibilityLiveRegion="polite" className="font-medium text-ink">
          {notice}
        </Text>
      ) : null}
    </ManagerPage>
  );
}
