import { Text, View } from "react-native";

import { Copy } from "@/shared/components/manager-page";
import { formatCurrency } from "@/shared/utils";

import { overdueAges } from "../overdue-ages";
import { countCustomers } from "../summary-text";
import type { ManagerBreakdowns, ManagerOverview } from "../types";
import { AGE_OPACITY, AgeBar } from "./age-bar";

export function OverdueBox({ overview }: { overview: ManagerOverview }) {
  const { count, overdueCents } = overview.lateCustomers;
  const customers = overview.overdueDetails ?? [];
  const ages = overdueAges(customers);
  const outsideCents =
    overdueCents - ages.reduce((sum, { cents }) => sum + cents, 0);

  return (
    <View testID="overdue-box" className="gap-3">
      {count === 0 ? (
        <Copy>Nenhum título vencido nesta leitura.</Copy>
      ) : (
        <Text className="font-medium text-sm text-ink-muted">
          {`${countCustomers(count)} · ${formatCurrency(overdueCents)}`}
        </Text>
      )}
      {count > 0 && customers.length ? (
        <>
          <AgeBar ages={ages} className="h-3.5" />
          <View className="flex-row flex-wrap gap-y-2">
            {ages.map(({ label, cents }, index) => (
              <View
                key={label}
                testID="age-range"
                className="w-1/2 flex-row gap-2"
              >
                <View
                  className="mt-1 h-2.5 w-2.5 rounded-sm bg-bad"
                  style={{ opacity: AGE_OPACITY[index] }}
                />
                <View className="shrink">
                  <Text className="font-semibold text-sm text-ink">
                    {formatCurrency(cents)}
                  </Text>
                  <Text className="font-sans text-[13px] text-ink-muted">
                    {label}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          {outsideCents > 0 ? (
            <Copy>
              {formatCurrency(outsideCents)} não pertencem a nenhuma faixa.
            </Copy>
          ) : null}
          {customers.map((customer) => (
            <LateCustomer key={customer.customerCode} customer={customer} />
          ))}
        </>
      ) : null}
    </View>
  );
}

function LateCustomer({
  customer,
}: {
  customer: ManagerBreakdowns["overdueDetails"][number];
}) {
  return (
    <View className="gap-0.5 border-t border-line pt-2.5">
      <View className="flex-row flex-wrap justify-between gap-x-2">
        <Text className="shrink font-semibold text-[15px] text-ink">
          {customer.companyName}
        </Text>
        <Text className="font-semibold text-[15px] text-ink">
          {formatCurrency(customer.overdueCents)}
        </Text>
      </View>
      <Text className="font-sans text-sm text-ink">
        {customer.seller} · {customer.state} · {customer.maxDaysOverdue} dias de
        atraso
      </Text>
      {customer.receivables.map((title) => (
        <Text
          key={title.number}
          className="font-sans text-[13px] leading-[18px] text-ink-muted"
        >
          Título {title.number} · {title.dueOn.split("-").reverse().join("/")} ·{" "}
          {formatCurrency(title.amountCents)}
        </Text>
      ))}
    </View>
  );
}
