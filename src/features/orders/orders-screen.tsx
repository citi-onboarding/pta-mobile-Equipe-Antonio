import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button, StatusChip, type StatusGlyph } from "@/shared/components";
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

import { OrderDetail } from "./order-detail";
import { OrderTotal } from "./order-total";
import { orders, type Order } from "./orders-data";

type Look = { tone: "neutral" | "ok" | "warn" | "bad"; glyph?: StatusGlyph };

/** The order statuses of the portal, in the web's order, with their look. */
const statusLooks: Record<string, Look> = {
  Rascunho: { tone: "neutral", glyph: "pencil" },
  Enviando: { tone: "neutral", glyph: "send" },
  "Enviado ao ERP": { tone: "ok" },
  "Erro de envio": { tone: "bad" },
  "Bloqueado por crédito": { tone: "bad", glyph: "lock" },
  "Aguardando financeiro": { tone: "warn", glyph: "clock" },
  Aprovado: { tone: "ok" },
  Recusado: { tone: "bad" },
};
const ALL_STATUSES = "Todos os status";
const statuses = [ALL_STATUSES, ...Object.keys(statusLooks)] as const;
const entries = orders;
const pageSize = 3;

function OrderStatus({ order }: { order: Order }) {
  return (
    <StatusChip
      label={order.status}
      tone={statusLooks[order.status]?.tone ?? "warn"}
      glyph={statusLooks[order.status]?.glyph}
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
      <OrderDetail
        order={selected}
        look={statusLooks[selected.status]}
        onBack={() => setSelected(null)}
      />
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
      {filtered.length ? (
        <View
          testID="order-list"
          className="overflow-hidden rounded-lg border border-l-4 border-line border-l-azul bg-surface-raised"
        >
          {filtered
            .slice(page * pageSize, (page + 1) * pageSize)
            .map((order, index) => (
              <View
                key={order.id}
                testID="order-card"
                className={`gap-3 p-4 ${index > 0 ? "border-t border-line" : ""}`}
              >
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
                    <View className="gap-0.5">
                      <Text className="font-display-semibold text-xs text-ink-muted">
                        Total
                      </Text>
                      <OrderTotal cents={order.totalCents} />
                    </View>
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
              </View>
            ))}
        </View>
      ) : null}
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
