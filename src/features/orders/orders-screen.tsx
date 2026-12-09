import { useState } from "react";
import { Pressable, Text } from "react-native";

import { Button, StatusChip } from "@/shared/components";
import {
  Copy,
  ExampleNotice,
  Fact,
  FilterGroup,
  ManagerPage,
  Panel,
  SearchField,
} from "@/shared/components/manager-page";
import { searchText } from "@/shared/utils/search-text";

const statuses = [
  "Todos os status",
  "No ERP",
  "Aguardando financeiro",
  "Recusado",
] as const;
const sellers = ["Todos", "Patrícia", "Rafael"] as const;
const entries = [
  {
    id: "PED-0142",
    customer: "Construtora Horizonte Exemplo",
    seller: "Patrícia",
    status: "No ERP",
    total: "R$ 3.240,00",
    erp: "48213",
    time: "07/12/2026 · 08:20",
  },
  {
    id: "PED-0141",
    customer: "Elétrica Farol Exemplo",
    seller: "Rafael",
    status: "Aguardando financeiro",
    total: "R$ 1.120,00",
    erp: "—",
    time: "07/12/2026 · 08:00",
  },
  {
    id: "PED-0140",
    customer: "Instalações Ponte Exemplo",
    seller: "Patrícia",
    status: "Recusado",
    total: "R$ 6.720,00",
    erp: "—",
    time: "04/12/2026 · 15:30",
  },
  {
    id: "PED-0139",
    customer: "Elétrica Farol Exemplo",
    seller: "Rafael",
    status: "No ERP",
    total: "R$ 940,00",
    erp: "48204",
    time: "04/12/2026 · 09:15",
  },
] as const;
type Order = (typeof entries)[number];
const pageSize = 3;

function OrderStatus({ order }: { order: Order }) {
  return (
    <StatusChip
      label={order.status}
      tone={
        order.status === "No ERP"
          ? "ok"
          : order.status === "Recusado"
            ? "bad"
            : "warn"
      }
    />
  );
}

export function OrdersScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>(statuses[0]);
  const [seller, setSeller] = useState<string>(sellers[0]);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Order | null>(null);
  const filtered = entries.filter(
    (order) =>
      searchText(order.customer).includes(searchText(search)) &&
      (status === statuses[0] || order.status === status) &&
      (seller === sellers[0] || order.seller === seller),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (selected)
    return (
      <ManagerPage
        eyebrow="Pedidos"
        title={selected.customer}
        description={`${selected.id} · ${selected.seller} · ${selected.time}`}
      >
        <Button
          label="Voltar para Pedidos"
          variant="ghost"
          onPress={() => setSelected(null)}
        />
        <ExampleNotice />
        <Panel title="Situação">
          <OrderStatus order={selected} />
          <Fact label="Nº ERP">{selected.erp}</Fact>
        </Panel>
        <Panel title="Itens do pedido">
          <Copy>1 lote · materiais elétricos de exemplo</Copy>
          <Fact label="Subtotal">{selected.total}</Fact>
          <Fact label="Total">{selected.total}</Fact>
        </Panel>
        <Panel title="Crédito do cliente hoje">
          <Fact label="Limite disponível">R$ 5.000,00</Fact>
          <Fact label="Total do pedido">{selected.total}</Fact>
        </Panel>
        <Panel title="Histórico">
          <Copy>Criado em {selected.time}</Copy>
          <Copy>{selected.status}</Copy>
        </Panel>
      </ManagerPage>
    );
  return (
    <ManagerPage
      eyebrow="Pedidos da equipe"
      title="Pedidos"
      description="Acompanhe os pedidos da equipe, o status e o número no ERP."
    >
      <ExampleNotice />
      <Panel>
        <SearchField
          label="Buscar cliente"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
        />
        <FilterGroup
          label="Status"
          choices={statuses}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(0);
          }}
        />
        <FilterGroup
          label="Vendedor"
          choices={sellers}
          value={seller}
          onChange={(value) => {
            setSeller(value);
            setPage(0);
          }}
        />
        <Button
          label="Limpar filtros"
          variant="ghost"
          onPress={() => {
            setSearch("");
            setStatus(statuses[0]);
            setSeller(sellers[0]);
            setPage(0);
          }}
        />
      </Panel>
      {!filtered.length ? <Copy>Nenhum pedido com esses filtros.</Copy> : null}
      {filtered.slice(page * pageSize, (page + 1) * pageSize).map((order) => (
        <Panel title={order.customer} key={order.id} accent testID="order-card">
          <OrderStatus order={order} />
          <Copy>
            {order.time} · {order.seller}
          </Copy>
          <Fact label="Total">{order.total}</Fact>
          <Fact label="Nº ERP">{order.erp}</Fact>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Ver pedido"
            onPress={() => setSelected(order)}
            className="min-h-11 justify-center self-start"
          >
            <Text className="font-display-semibold text-base text-azul underline">
              Ver pedido
            </Text>
          </Pressable>
        </Panel>
      ))}
      {pages > 1 ? (
        <Panel>
          <Copy>
            Página {page + 1} de {pages}
          </Copy>
          <Button
            label="Anterior"
            variant="secondary"
            disabled={page === 0}
            onPress={() => setPage(page - 1)}
          />
          <Button
            label="Próxima"
            variant="secondary"
            disabled={page + 1 === pages}
            onPress={() => setPage(page + 1)}
          />
        </Panel>
      ) : null}
    </ManagerPage>
  );
}
