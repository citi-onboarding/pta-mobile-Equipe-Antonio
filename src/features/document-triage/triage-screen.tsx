import { useEffect, useState } from "react";
import { ActivityIndicator, Text } from "react-native";

import { Button } from "@/shared/components";
import {
  Copy,
  ExampleNotice,
  Fact,
  ManagerPage,
  Panel,
} from "@/shared/components/manager-page";

const file = "pedido-horizonte-exemplo.pdf";
const steps = [
  "Escaneando o documento…",
  "Identificando o tipo e o cliente…",
  "Montando o resultado…",
] as const;

export function TriageScreen() {
  const [selected, setSelected] = useState(false);
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (step < 0 || step >= steps.length) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === steps.length) setResult(true);
    }, 320);
    return () => clearTimeout(timer);
  }, [step]);
  const busy = step >= 0 && step < steps.length;
  const download = () => setNotice("Demonstração. Nenhum PDF foi baixado.");
  return (
    <ManagerPage
      eyebrow="Documentos · leitura assistida"
      title={result ? "Resultado da triagem" : "Triagem"}
      description="Veja o tipo, o cliente e o motivo da classificação em um exemplo."
    >
      <ExampleNotice />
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
          <Panel title="Pedido">
            <Copy>{file}</Copy>
            <Fact label="Cliente">Construtora Horizonte Exemplo</Fact>
            <Fact label="Motivo">
              O exemplo contém itens, quantidades e condições comerciais.
            </Fact>
            <Button label="Baixar PDF" variant="secondary" onPress={download} />
          </Panel>
          <Panel title="Passos da análise">
            <Copy>1. Identificação do tipo</Copy>
            <Copy>2. Correspondência com cliente fictício</Copy>
            <Copy>3. Explicação do resultado</Copy>
          </Panel>
        </>
      ) : (
        <>
          <Panel title="Documento em PDF">
            <Copy>
              Demonstração. O app usa um PDF de exemplo local e apresenta um
              resultado fixo.
            </Copy>
            <Button
              label={
                selected
                  ? "PDF de exemplo selecionado"
                  : "Selecionar PDF de exemplo"
              }
              variant="secondary"
              disabled={busy}
              onPress={() => setSelected(true)}
            />
            {selected ? <Copy>{file}</Copy> : null}
            {busy ? (
              <>
                <ActivityIndicator />
                <Text
                  accessibilityLiveRegion="polite"
                  className="font-medium text-ink"
                >
                  {steps[step]}
                </Text>
              </>
            ) : null}
            <Button
              label="Simular triagem"
              disabled={busy || !selected}
              onPress={() => {
                setNotice("");
                setStep(0);
              }}
            />
          </Panel>
          <Panel title="Triagens anteriores">
            <Fact label="Pedido de exemplo">{file}</Fact>
            <Copy>07/12/2026 · Construtora Horizonte Exemplo</Copy>
            <Button
              label="Ver resultado"
              variant="secondary"
              disabled={busy}
              onPress={() => setResult(true)}
            />
            <Button label="Baixar PDF" variant="ghost" onPress={download} />
          </Panel>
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
