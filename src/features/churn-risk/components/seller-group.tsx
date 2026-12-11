import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button, cardClassName } from "@/shared/components";

import type { ListedRecord } from "../types";
import { bandName, RiskBandBadge } from "./risk-band-badge";
import { messageToSeller } from "../message-to-seller";
import { NO_SELLER } from "../no-seller";
import { MessageDialog } from "./message-dialog";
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

/**
 * One seller's customers at risk: who they are, why, and the message to
 * the seller, reviewed in a dialog. Each row opens the customer's record when there is one.
 * The customers without a seller form a group with nobody to message.
 */
export function SellerGroup({
  group,
  onOpenExample,
  onForward,
  managerName,
}: {
  group: SellerGroupData;
  onOpenExample?: (id: string) => void;
  /** The manager opened the message to the seller: these customers go to them. */
  onForward?: (customerIds: string[]) => void;
  /** The signed-in manager, who signs the message. */
  managerName?: string;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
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
      {records.map((record) => {
        const content = (
          <>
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
          </>
        );
        const rowClass =
          "gap-1 border-l-2 border-l-azul bg-surface px-3 py-2.5";
        // Without a customer record to open, the row is plain text.
        return onOpenExample ? (
          <Pressable
            key={record.customer.id}
            testID="churn-risk-row"
            accessibilityRole="button"
            accessibilityLabel={`Ver ficha de ${record.customer.name}`}
            onPress={() => onOpenExample(record.customer.id)}
            className={`${rowClass} active:bg-surface-alt`}
          >
            {content}
          </Pressable>
        ) : (
          <View
            key={record.customer.id}
            testID="churn-risk-row"
            accessible
            accessibilityLabel={`${record.customer.name}, risco ${bandName(record.band)}, ${record.reason}`}
            className={rowClass}
          >
            {content}
          </View>
        );
      })}
      {seller === NO_SELLER ? null : (
        <Button
          label={actionText(seller, records.length)}
          accessibilityLabel={actionText(seller, records.length)}
          variant="secondary"
          onPress={() => setDialogOpen(true)}
        />
      )}
      {dialogOpen ? (
        <MessageDialog
          seller={seller}
          initialMessage={messageToSeller({ seller, records, managerName })}
          onForward={() => onForward?.(records.map((r) => r.customer.id))}
          onClose={() => setDialogOpen(false)}
        />
      ) : null}
    </View>
  );
}
