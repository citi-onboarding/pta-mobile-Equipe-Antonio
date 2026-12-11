import { Pressable, Text, View } from "react-native";

import { StatusChip, type StatusGlyph } from "@/shared/components";
import {
  ExampleNotice,
  ManagerPage,
  Panel,
} from "@/shared/components/manager-page";

import { OrderTotal } from "./order-total";
import { formatBRL, type Order } from "./orders-data";

export type StatusLook = {
  tone: "neutral" | "ok" | "warn" | "bad";
  glyph?: StatusGlyph;
};

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 gap-0.5">
      <Text className="font-display-semibold text-xs text-ink-muted">
        {label}
      </Text>
      <Text
        className="font-medium text-base text-ink"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {value}
      </Text>
    </View>
  );
}

export function OrderDetail({
  order,
  look,
  onBack,
}: {
  order: Order;
  look: StatusLook | undefined;
  onBack: () => void;
}) {
  return (
    <ManagerPage eyebrow="Pedidos" title={order.customer}>
      <ExampleNotice />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar para Pedidos"
        onPress={onBack}
        className="min-h-11 flex-row items-center gap-3 self-start"
      >
        <View className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-raised">
          <Text className="font-display text-lg text-ink">←</Text>
        </View>
        <Text className="font-display-semibold text-sm text-ink-muted">
          Voltar para{"\n"}Pedidos
        </Text>
      </Pressable>
      <View className="gap-2">
        <Text className="font-sans text-xs leading-4 text-ink-muted">
          {`${order.customerCode} · ${order.sellerName} (${order.seller}) · criado em ${order.time}`}
        </Text>
        <View className="items-start">
          <StatusChip
            label={order.status}
            tone={look?.tone ?? "warn"}
            glyph={look?.glyph}
          />
        </View>
      </View>
      <Panel title="Itens do pedido">
        {order.items.map((item) => (
          <View
            key={item.code}
            testID="order-item"
            className="gap-2 border-l-4 border-l-azul pl-3"
          >
            <View className="gap-0.5">
              <Text className="font-display-semibold text-base text-ink">
                {item.name}
              </Text>
              <Text className="font-sans text-xs text-ink-muted">
                {item.code}
              </Text>
            </View>
            <View className="flex-row gap-4">
              <Pair
                label="Quantidade"
                value={`${item.quantity} ${item.unit}`}
              />
              <Pair label="Preço unitário" value={formatBRL(item.unitCents)} />
            </View>
            <Pair label="Subtotal" value={formatBRL(item.subtotalCents)} />
          </View>
        ))}
        <View className="flex-row items-center justify-between border-t border-line pt-3">
          <Text className="font-display-semibold text-base text-ink">
            Total
          </Text>
          <OrderTotal cents={order.totalCents} large />
        </View>
      </Panel>
      <Panel title="Crédito do cliente hoje">
        <View className="flex-row gap-4">
          <View className="flex-1 gap-0.5">
            <Text className="font-display-semibold text-xs text-ink-muted">
              Total do pedido
            </Text>
            <OrderTotal cents={order.totalCents} />
          </View>
          <Pair label="Limite disponível" value={formatBRL(order.limitCents)} />
        </View>
      </Panel>
      <Panel title="Histórico">
        {order.history.map((entry) => (
          <View
            key={`${entry.status}-${entry.when}`}
            testID="order-history-entry"
            className="flex-row gap-3"
          >
            <View className="mt-1.5 h-2 w-2 rounded-full bg-azul" />
            <View className="gap-0.5">
              <Text className="font-display-semibold text-base text-ink">
                {`${entry.status} · ${entry.actor}`}
              </Text>
              <Text className="font-sans text-xs text-ink-muted">
                {entry.when}
              </Text>
            </View>
          </View>
        ))}
      </Panel>
    </ManagerPage>
  );
}
