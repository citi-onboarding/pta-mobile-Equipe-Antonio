import { Text, View } from "react-native";

import { Copy, Fact, ManagerPage } from "@/shared/components/manager-page";

import {
  contracts,
  countBySituation,
  formatDate,
  referenceDate,
  situationOf,
  sortByNotice,
  type Contract,
  type ContractSituation,
} from "./contract-status";
import { SituationChip, situationStyle } from "./contract-status-chip";

const summaryOrder: readonly ContractSituation[] = [
  "noticeOverdue",
  "noticeSoon",
  "onTrack",
  "expired",
];

function chipText(situation: ContractSituation, notice: string) {
  switch (situation) {
    case "expired":
      return { label: "Vencido" };
    case "noticeOverdue":
      return { label: "Prazo de aviso vencido", detail: formatDate(notice) };
    case "noticeSoon":
      return { label: "Avisar até", detail: formatDate(notice) };
    default:
      return { label: "Em dia" };
  }
}

function ContractCard({ contract }: { contract: Contract }) {
  const situation = situationOf(contract);
  const { label, detail } = chipText(situation, contract.notice);
  const spoken = detail ? `${label} ${detail}` : label;
  return (
    <View
      testID="contract-card"
      accessible
      accessibilityLabel={`Contrato ${contract.id}, ${contract.name}, situação: ${spoken}`}
      className="gap-3 rounded-lg border border-line border-l-4 border-l-azul bg-surface-raised p-3"
    >
      <Text
        accessibilityRole="header"
        className="font-display text-base text-ink"
      >
        {contract.name}
      </Text>
      <View className="flex-row gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="font-display-semibold text-xs text-ink-muted">
            Número
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            <Text
              className="font-display-semibold text-sm text-ink"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {contract.id}
            </Text>
            {contract.active ? (
              <View className="rounded-full border border-azul px-2 py-0.5">
                <Text className="font-display-semibold text-xs text-azul">
                  Ativo
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <View className="flex-1">
          <Fact label="Fim da vigência">{formatDate(contract.ends)}</Fact>
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Fact label="Data limite de aviso">
            {formatDate(contract.notice)}
          </Fact>
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-display-semibold text-xs text-ink-muted">
            Situação
          </Text>
          <SituationChip
            situation={situation}
            label={label}
            detail={detail}
            testID="contract-situation"
          />
        </View>
      </View>
    </View>
  );
}

export function ContractsScreen() {
  const counts = countBySituation(contracts);
  return (
    <ManagerPage
      eyebrow={`CONTRATOS · SITUAÇÃO EM ${formatDate(referenceDate)}`}
      title="Contratos"
      description="Contratos de fornecimento ordenados pela data limite de aviso, para decidir cada renovação a tempo."
    >
      <View
        testID="sample-data-notice"
        className="rounded-md border border-dashed border-line-forte px-3 py-2"
      >
        <Copy>
          <Text className="font-display-semibold text-ink">
            Contratos inventados
          </Text>
          {" · a lista real ainda não está ligada."}
        </Copy>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {summaryOrder.map((situation) => {
          const { label } = situationStyle[situation];
          return (
            <View
              key={situation}
              testID="contract-counter"
              accessible
              accessibilityLabel={`${label}: ${counts[situation]}`}
              className="min-w-[45%] flex-1 gap-2 rounded-lg border border-line bg-surface-raised p-3"
            >
              <SituationChip situation={situation} label={label} />
              <Text
                className="font-display text-3xl text-ink"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {counts[situation]}
              </Text>
            </View>
          );
        })}
      </View>
      {sortByNotice(contracts).map((contract) => (
        <ContractCard key={contract.id} contract={contract} />
      ))}
    </ManagerPage>
  );
}
