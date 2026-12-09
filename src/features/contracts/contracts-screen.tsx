import { useState } from "react";
import { Text, View } from "react-native";

import { StatusChip } from "@/shared/components";
import {
  Copy,
  ExampleNotice,
  Fact,
  FilterGroup,
  ManagerPage,
  Panel,
} from "@/shared/components/manager-page";

const statuses = ["Todos", "Aviso próximo", "Vigente", "Encerrado"] as const;
const contracts = [
  {
    id: "CT-009",
    name: "Instalações Ponte Exemplo",
    ends: "27/11/2026",
    notice: "2026-10-27",
    status: "Encerrado",
    amendment: false,
  },
  {
    id: "CT-018",
    name: "Construtora Horizonte Exemplo",
    ends: "10/01/2027",
    notice: "2026-12-10",
    status: "Aviso próximo",
    amendment: true,
  },
  {
    id: "CT-024",
    name: "Elétrica Farol Exemplo",
    ends: "16/03/2027",
    notice: "2027-02-16",
    status: "Vigente",
    amendment: false,
  },
] as const;

export function ContractsScreen() {
  const [status, setStatus] = useState<string>(statuses[0]);
  const visible = contracts
    .filter((contract) => status === statuses[0] || status === contract.status)
    .sort((a, b) => a.notice.localeCompare(b.notice));
  const countOf = (situation: string) =>
    situation === statuses[0]
      ? contracts.length
      : contracts.filter((contract) => contract.status === situation).length;
  return (
    <ManagerPage
      eyebrow="Contratos de fornecimento"
      title="Contratos"
      description="Acompanhe as datas limite de aviso para decidir cada renovação a tempo."
    >
      <ExampleNotice />
      <View className="flex-row flex-wrap gap-2">
        {statuses.map((situation) => (
          <View
            key={situation}
            testID="contract-counter"
            className="min-w-[45%] flex-1 gap-1 rounded-lg border border-line bg-surface-raised p-3"
          >
            <Text className="font-display text-2xl text-ink">
              {countOf(situation)}
            </Text>
            <Text className="font-sans text-sm text-ink-muted">
              {situation}
            </Text>
          </View>
        ))}
      </View>
      <FilterGroup
        label="Situação"
        choices={statuses}
        value={status}
        onChange={setStatus}
      />
      <Copy>{visible.length} contrato(s)</Copy>
      {visible.map(({ id, name, ends, notice, status, amendment }) => (
        <Panel key={id} title={name} testID="contract-card" accent>
          <StatusChip
            label={status}
            tone={
              status === "Vigente"
                ? "ok"
                : status === "Aviso próximo"
                  ? "warn"
                  : "bad"
            }
          />
          {amendment ? (
            <View className="self-start rounded-full border border-line-forte px-2.5 py-0.5">
              <Text className="font-display-semibold text-[13px] text-ink">
                Aditivo
              </Text>
            </View>
          ) : null}
          <Fact label="Número">{id}</Fact>
          <Fact label="Fim da vigência">{ends}</Fact>
          <Fact label="Data limite de aviso">
            {notice.split("-").reverse().join("/")}
          </Fact>
        </Panel>
      ))}
    </ManagerPage>
  );
}
