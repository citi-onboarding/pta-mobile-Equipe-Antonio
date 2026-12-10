import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button, StatusChip } from "@/shared/components";
import {
  Copy,
  ExampleNotice,
  Fact,
  ManagerPage,
  Panel,
  SearchField,
  SelectField,
} from "@/shared/components/manager-page";
import { searchText } from "@/shared/utils/search-text";

type Tone = "neutral" | "ok" | "warn" | "bad";

/** The order statuses of the portal, in the web's order, with their tone. */
const statusTones: Record<string, Tone> = {
  Rascunho: "neutral",
  Enviando: "neutral",
  "Enviado ao ERP": "ok",
  "Erro de envio": "bad",
  "Bloqueado por crédito": "bad",
  "Aguardando financeiro": "warn",
  Aprovado: "ok",
  Recusado: "bad",
};
const ALL_STATUSES = "Todos os status";
const statuses = [ALL_STATUSES, ...Object.keys(statusTones)] as const;
const entries = [
  {
    id: "PED-0142",
    customer: "Comercial Arcoverde Ltda",
    seller: "V002",
    status: "Rascunho",
    total: "R$ 3.331,80",
    erp: "—",
    time: "07/12/2026 às 08h12",
  },
  {
    id: "PED-0141",
    customer: "Elétrica Farol Exemplo",
    seller: "V001",
    status: "Aguardando financeiro",
    total: "R$ 1.120,00",
    erp: "—",
    time: "07/12/2026 às 08h00",
  },
  {
    id: "PED-0140",
    customer: "Instalações Ponte Exemplo",
    seller: "V001",
    status: "Recusado",
    total: "R$ 6.720,00",
    erp: "—",
    time: "04/12/2026 às 15h30",
  },
  {
    id: "PED-0139",
    customer: "Construtora Horizonte Exemplo",
    seller: "V002",
    status: "Aprovado",
    total: "R$ 3.240,00",
    erp: "48213",
    time: "04/12/2026 às 09h15",
  },
  {
    id: "PED-0138",
    customer: "Elétrica Farol Exemplo",
    seller: "V001",
    status: "Enviado ao ERP",
    total: "R$ 940,00",
    erp: "48204",
    time: "03/12/2026 às 17h40",
  },
  {
    id: "PED-0137",
    customer: "Comercial Arcoverde Ltda",
    seller: "V002",
    status: "Bloqueado por crédito",
    total: "R$ 8.150,00",
    erp: "—",
    time: "03/12/2026 às 10h05",
  },
  {
    id: "PED-0136",
    customer: "Instalações Ponte Exemplo",
    seller: "V001",
    status: "Erro de envio",
    total: "R$ 2.480,00",
    erp: "—",
    time: "02/12/2026 às 14h22",
  },
  {
    id: "PED-0135",
    customer: "Construtora Horizonte Exemplo",
    seller: "V002",
    status: "Enviando",
    total: "R$ 1.760,00",
    erp: "—",
    time: "02/12/2026 às 09h48",
  },
] as const;
type Order = (typeof entries)[number];
const pageSize = 3;

function OrderStatus({ order }: { order: Order }) {
  return (
    <StatusChip
      label={order.status}
      tone={statusTones[order.status] ?? "warn"}
    />
  );
}

export function OrdersScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>(ALL_STATUSES);
  const [seller, setSeller] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Order | null>(null);
  const filtered = entries.filter(
    (order) =>
      searchText(order.customer).includes(searchText(search)) &&
      (status === ALL_STATUSES || order.status === status) &&
      searchText(order.seller).includes(searchText(seller)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const canClear = Boolean(search || seller || status !== ALL_STATUSES);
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
      eyebrow="Pedidos · atualizado em 07/12"
      title="Pedidos"
      description="Acompanhe os pedidos da equipe, o status de cada um e o número no ERP."
    >
      <ExampleNotice>
        Dados de exemplo · estes pedidos não vêm do servidor.
      </ExampleNotice>
      <Panel>
        <SearchField
          label="Buscar cliente"
          placeholder="Nome ou código do cliente"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
        />
        <SelectField
          label="Status"
          options={statuses}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(0);
          }}
        />
        <SearchField
          label="Vendedor"
          placeholder="Código, ex.: V001"
          value={seller}
          onChange={(value) => {
            setSeller(value);
            setPage(0);
          }}
        />
        {canClear ? (
          <View className="items-start">
            <Button
              label="Limpar filtros"
              variant="secondary"
              onPress={() => {
                setSearch("");
                setStatus(ALL_STATUSES);
                setSeller("");
                setPage(0);
              }}
            />
          </View>
        ) : null}
      </Panel>
      <Copy>Escolha o nome de um cliente para ver só os pedidos dele:</Copy>
      {!filtered.length ? <Copy>Nenhum pedido com esses filtros.</Copy> : null}
      {filtered.slice(page * pageSize, (page + 1) * pageSize).map((order) => (
        <Panel key={order.id} accent testID="order-card">
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Só pedidos de ${order.customer}`}
            onPress={() => {
              setSearch(order.customer);
              setPage(0);
            }}
            className="min-h-11 justify-center self-start"
          >
            <Text className="font-display-semibold text-lg text-azul underline">
              {order.customer}
            </Text>
          </Pressable>
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Fact label="Data e hora">{order.time}</Fact>
            </View>
            <View className="flex-1">
              <Fact label="Total">{order.total}</Fact>
            </View>
          </View>
          <View className="flex-row gap-4">
            <View className="flex-1 gap-1">
              <Text className="font-display-semibold text-xs text-ink-muted">
                Status
              </Text>
              <View className="items-start">
                <OrderStatus order={order} />
              </View>
            </View>
            <View className="flex-1">
              <Fact label="Nº ERP">{order.erp}</Fact>
            </View>
          </View>
          <Fact label="Vendedor">{order.seller}</Fact>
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
