import { useState } from "react";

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
  const visible = contracts.filter(
    (contract) => status === statuses[0] || status === contract.status,
  );
  return (
    <ManagerPage
      eyebrow="Contratos de fornecimento"
      title="Contratos"
      description="Acompanhe as datas limite de aviso para decidir cada renovação a tempo."
    >
      <ExampleNotice />
      <FilterGroup
        label="Situação"
        choices={statuses}
        value={status}
        onChange={setStatus}
      />
      <Copy>{visible.length} contrato(s)</Copy>
      {visible.map(({ id, name, ends, notice, status, amendment }) => (
        <Panel key={id} title={name}>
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
          <Fact label="Número">
            {id}
            {amendment ? " · Aditivo" : ""}
          </Fact>
          <Fact label="Fim da vigência">{ends}</Fact>
          <Fact label="Data limite de aviso">
            {notice.split("-").reverse().join("/")}
          </Fact>
        </Panel>
      ))}
    </ManagerPage>
  );
}
