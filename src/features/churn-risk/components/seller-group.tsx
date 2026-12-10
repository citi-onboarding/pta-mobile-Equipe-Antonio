import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button, cardClassName } from "@/shared/components";

import type { ListedRecord } from "../types";
import { RiskBandBadge } from "./risk-band-badge";
import { typography } from "./typography";

export type SellerGroupData = { seller: string; records: ListedRecord[] };

/** The records in the order each seller first appears. */
export function groupBySeller(records: ListedRecord[]): SellerGroupData[] {
  const groups = new Map<string, SellerGroupData>();
  for (const record of records) {
    const name = record.seller.name;
    const group = groups.get(name) ?? { seller: name, records: [] };
    group.records.push(record);
    groups.set(name, group);
  }
  return [...groups.values()];
}

const firstName = (seller: string) => seller.split(" ")[0] ?? seller;

const countText = (count: number) =>
  count === 1 ? "1 cliente fora do ritmo" : `${count} clientes fora do ritmo`;

const actionText = (seller: string, count: number) =>
  count === 1
    ? `Falar com ${firstName(seller)} sobre o cliente`
    : `Falar com ${firstName(seller)} sobre os ${count}`;

/** The message the manager would send; it is only shown, never sent. */
const messageFor = ({ seller, records }: SellerGroupData) =>
  `Oi, ${firstName(seller)}. ${records
    .map((record) => `${record.customer.name}: ${record.reason}.`)
    .join(
      " ",
    )} Consegue falar com ${records.length === 1 ? "o cliente" : "os clientes"} esta semana?`;

/**
 * One seller's customers at risk: who they are, why, and a demonstration of
 * the message to the seller. Each row opens the customer's record.
 */
export function SellerGroup({
  group,
  onOpenExample,
  onForward,
}: {
  group: SellerGroupData;
  onOpenExample?: (id: string) => void;
  /** The manager opened the message to the seller: these customers go to them. */
  onForward?: (customerIds: string[]) => void;
}) {
  const [noteOpen, setNoteOpen] = useState(false);
  const { seller, records } = group;

  return (
    <View testID="seller-group" className={`gap-3 ${cardClassName}`}>
      <View className="flex-row items-center gap-3">
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="size-9 items-center justify-center rounded-full bg-surface-alt"
        >
          <Text className="font-display text-sm text-azul">
            {seller.charAt(0)}
          </Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text
            accessibilityRole="header"
            className="font-display text-lg text-ink"
          >
            {seller}
          </Text>
          <Text className="font-sans text-sm text-ink-muted">
            {countText(records.length)}
          </Text>
        </View>
      </View>
      {records.map((record) => (
        <Pressable
          key={record.customer.id}
          testID="churn-risk-row"
          accessibilityRole="button"
          accessibilityLabel={`Ver ficha de ${record.customer.name}`}
          onPress={() => onOpenExample?.(record.customer.id)}
          className="gap-1 border-l-2 border-l-azul bg-surface px-3 py-2.5 active:bg-surface-alt"
        >
          <View className="flex-row items-start justify-between gap-3">
            <Text className="min-w-0 flex-1 font-display-semibold text-base text-ink">
              {record.customer.name}
            </Text>
            <RiskBandBadge band={record.band} />
          </View>
          <Text
            className="font-sans text-sm text-ink-muted"
            style={typography.numbers}
          >
            {record.reason}
          </Text>
        </Pressable>
      ))}
      <Button
        label={actionText(seller, records.length)}
        accessibilityLabel={actionText(seller, records.length)}
        variant="secondary"
        onPress={() => {
          if (!noteOpen) onForward?.(records.map((r) => r.customer.id));
          setNoteOpen((open) => !open);
        }}
      />
      {noteOpen ? (
        <View
          testID="contact-note"
          className="gap-1 rounded-md border border-dashed border-line-forte px-3 py-2"
        >
          <Text className="font-sans text-sm text-ink">
            {messageFor(group)}
          </Text>
          <Text className="font-sans text-[13px] text-ink-muted">
            Demonstração: nada é enviado.
          </Text>
        </View>
      ) : null}
    </View>
  );
}
