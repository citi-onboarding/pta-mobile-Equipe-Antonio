import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button, StatusChip } from "@/shared/components";
import {
  Copy,
  ExampleNotice,
  ManagerPage,
  Panel,
  SearchField,
} from "@/shared/components/manager-page";
import { searchText } from "@/shared/utils/search-text";
import {
  availableCredit,
  customers,
  daysLate,
  formatDate,
  money,
  riskExamples,
  type CustomerStatus,
  type SampleCustomer,
} from "./sample-data";

const tryWords = ["Aracati", "Construtora", "Mossoró", "Ltda"] as const;

const statusTone = {
  Ativo: "ok",
  Inativo: "neutral",
  Bloqueado: "bad",
} as const satisfies Record<CustomerStatus, "ok" | "neutral" | "bad">;

const dayLabel = (days: number) => (days === 1 ? "1 dia" : `${days} dias`);

function CustomerChips({ customer }: { customer: SampleCustomer }) {
  return (
    <View testID="customer-chips" className="flex-row flex-wrap gap-2">
      <StatusChip tone={statusTone[customer.status]} label={customer.status} />
      {customer.overdue > 0 ? (
        <StatusChip tone="bad" label="Títulos vencidos" />
      ) : null}
    </View>
  );
}

export function CustomersScreen({
  onOpen,
}: {
  onOpen: (code: string) => void;
}) {
  const [search, setSearch] = useState("");
  const searching = search.trim().length >= 2;
  const results = searching
    ? customers.filter(({ name, code, city, cnpj }) =>
        searchText(`${name} ${code} ${city} ${cnpj}`).includes(
          searchText(search),
        ),
      )
    : [];
  return (
    <ManagerPage
      eyebrow="Cadastro · situação em 07/12"
      title="Clientes"
      description="Busque um cliente para ver a ficha, o limite disponível e os títulos vencidos."
    >
      <ExampleNotice>
        Dados de exemplo · os nomes, códigos e valores desta página são
        inventados.
      </ExampleNotice>
      <Panel>
        <SearchField
          label="Buscar cliente"
          value={search}
          onChange={setSearch}
        />
        <View className="flex-row flex-wrap items-center gap-2">
          <Text className="font-sans text-sm text-ink-muted">Experimente:</Text>
          {tryWords.map((word) => (
            <Pressable
              key={word}
              accessibilityRole="button"
              accessibilityLabel={word}
              onPress={() => setSearch(word)}
              className="min-h-11 justify-center rounded-full border border-line-forte px-3"
            >
              <Text className="font-display text-sm text-azul">{word}</Text>
            </Pressable>
          ))}
        </View>
      </Panel>
      <Copy>
        {!searching
          ? "Digite ao menos 2 letras do nome, código ou cidade."
          : results.length
            ? results.length === 1
              ? "1 cliente encontrado"
              : `${results.length} clientes encontrados`
            : "Nenhum cliente encontrado."}
      </Copy>
      {results.map((customer) => (
        <Pressable
          key={customer.code}
          accessibilityRole="button"
          accessibilityLabel={`Abrir ficha de ${customer.name}`}
          onPress={() => onOpen(customer.code)}
          className="gap-2 rounded-lg border border-line bg-surface-raised p-4"
        >
          <View className="flex-row items-start justify-between gap-3">
            <Text className="flex-1 font-display text-lg text-azul underline">
              {customer.name}
            </Text>
            <View className="items-end gap-1.5">
              <StatusChip
                tone={statusTone[customer.status]}
                label={customer.status}
              />
              {customer.overdue > 0 ? (
                <StatusChip tone="bad" label="Títulos vencidos" />
              ) : null}
            </View>
          </View>
          <Text className="font-sans text-sm text-ink-muted">
            {customer.code} · CNPJ {customer.cnpj}
          </Text>
          <Text className="font-semibold text-base text-ink">
            {customer.city}
          </Text>
          <Text className="font-sans text-sm text-ink-muted">
            Vendedor: {customer.seller}
          </Text>
        </Pressable>
      ))}
    </ManagerPage>
  );
}

function Cell({ label, children }: { label: string; children: string }) {
  return (
    <View className="w-[48%] gap-0.5">
      <Text className="font-sans text-xs text-ink-muted">{label}</Text>
      <Text className="font-display-semibold text-base text-ink">
        {children}
      </Text>
    </View>
  );
}

function CreditLine({
  label,
  value,
  dot,
}: {
  label: string;
  value: number;
  dot?: string;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-row items-center gap-2">
        {dot ? <View className={`size-2.5 rounded-full ${dot}`} /> : null}
        <Text className="font-sans text-base text-ink-muted">{label}</Text>
      </View>
      <Text className="font-display-semibold text-base text-ink">
        {money(value)}
      </Text>
    </View>
  );
}

export function CustomerSheet({
  code,
  onBack,
}: {
  code: string;
  onBack: () => void;
}) {
  const [rhythm, setRhythm] = useState(code.startsWith("sample-customer-"));
  const [notice, setNotice] = useState("");
  const [message, setMessage] = useState(false);
  const customer = [...customers, ...riskExamples].find(
    (entry) => entry.code === code,
  );
  if (!customer)
    return (
      <ManagerPage eyebrow="Clientes" title="Cliente não encontrado">
        <Button label="Voltar" onPress={onBack} />
      </ManagerPage>
    );
  const available = availableCredit(customer);
  return (
    <ManagerPage eyebrow="Ficha do cliente" title={customer.name}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Voltar para Clientes"
        onPress={onBack}
        className="min-h-11 flex-row items-center gap-3 self-start"
      >
        <View className="size-11 items-center justify-center rounded-full border border-line-forte">
          <Text className="font-display text-lg text-ink">←</Text>
        </View>
        <Text className="font-display-semibold text-base text-ink">
          Voltar para Clientes
        </Text>
      </Pressable>
      <ExampleNotice />
      <CustomerChips customer={customer} />
      <Text className="font-sans text-sm text-ink-muted">
        {customer.code} · CNPJ {customer.cnpj}
      </Text>
      <View testID="customer-facts" className="flex-row flex-wrap gap-y-3">
        <Cell label="Segmento">{customer.segment}</Cell>
        <Cell label="Cidade/UF">{customer.city}</Cell>
        <Cell label="Vendedor">{customer.seller}</Cell>
        <Cell label="Status">{customer.status}</Cell>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          rhythm ? "Ocultar ritmo de compra" : "Ver ritmo de compra e boletos"
        }
        onPress={() => setRhythm(!rhythm)}
        className="min-h-11 justify-center self-start"
      >
        <Text className="font-display-semibold text-base text-azul underline">
          {rhythm ? "Ocultar ritmo de compra" : "Ver ritmo de compra e boletos"}
        </Text>
      </Pressable>
      {rhythm ? <Rhythm customer={customer} /> : null}
      <Panel title="Limite disponível">
        <View
          testID="credit-bar"
          accessible
          accessibilityLabel={`Limite de ${money(customer.limit)}: ${money(customer.open)} em aberto, ${money(customer.overdue)} vencido e ${money(available)} disponível.`}
          className="h-3.5 flex-row gap-1 overflow-hidden rounded-full"
        >
          {customer.open > 0 ? (
            <View className="bg-azul" style={{ flex: customer.open }} />
          ) : null}
          {customer.overdue > 0 ? (
            <View className="bg-bad" style={{ flex: customer.overdue }} />
          ) : null}
          {available > 0 ? (
            <View className="bg-energia" style={{ flex: available }} />
          ) : null}
        </View>
        <CreditLine label="Limite de crédito" value={customer.limit} />
        <CreditLine label="– Em aberto" value={customer.open} dot="bg-azul" />
        <CreditLine label="– Vencido" value={customer.overdue} dot="bg-bad" />
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-row items-center gap-2">
            <View className="size-2.5 rounded-full bg-energia" />
            <Text className="font-sans text-base text-ink-muted">
              = Disponível
            </Text>
          </View>
          <Text className="font-display-extrabold text-2xl text-ink">
            {money(available)}
          </Text>
        </View>
      </Panel>
      <Panel title="Títulos vencidos">
        {customer.overdueTitles.length ? (
          customer.overdueTitles.map((title) => {
            const days = daysLate(title.due);
            return (
              <View
                key={title.number}
                accessible
                accessibilityLabel={`Título ${title.number}, vencimento ${formatDate(title.due)}, ${dayLabel(days)} de atraso, ${money(title.amount)}`}
                className="flex-row justify-between gap-2 rounded-md border border-line bg-surface p-3"
              >
                <View className="gap-0.5">
                  <Text className="font-sans text-xs text-ink-muted">
                    Título
                  </Text>
                  <Text className="font-display-semibold text-sm text-ink">
                    {title.number}
                  </Text>
                </View>
                <View className="gap-0.5">
                  <Text className="font-sans text-xs text-ink-muted">
                    Vencimento
                  </Text>
                  <Text className="font-display-semibold text-sm text-ink">
                    {formatDate(title.due)}
                  </Text>
                </View>
                <View className="gap-0.5">
                  <Text className="font-sans text-xs text-ink-muted">
                    Dias de atraso
                  </Text>
                  <Text className="font-display-semibold text-sm text-bad">
                    {dayLabel(days)}
                  </Text>
                </View>
                <View className="gap-0.5">
                  <Text className="font-sans text-xs text-ink-muted">
                    Valor
                  </Text>
                  <Text className="font-display-semibold text-sm text-ink">
                    {money(title.amount)}
                  </Text>
                </View>
              </View>
            );
          })
        ) : (
          <Copy>Nenhum título vencido.</Copy>
        )}
      </Panel>
      <Panel title="Responsável pela carteira">
        <Text className="font-display-semibold text-base text-ink">
          {customer.seller}
        </Text>
        <Button
          variant="secondary"
          label={`Falar com ${customer.seller}`}
          onPress={() => setMessage(true)}
        />
        {message ? (
          <>
            <Copy>
              Prévia de mensagem · Verifique o ritmo de compra e os títulos do
              cliente de exemplo.
            </Copy>
            <Button
              label="Fechar prévia"
              variant="ghost"
              onPress={() => setMessage(false)}
            />
          </>
        ) : null}
      </Panel>
      <Button
        label="Novo pedido"
        onPress={() => setNotice("Demonstração. Nenhum pedido foi criado.")}
      />
      {notice ? (
        <Text accessibilityLiveRegion="polite" className="font-medium text-ink">
          {notice}
        </Text>
      ) : null}
    </ManagerPage>
  );
}

function Rhythm({ customer }: { customer: SampleCustomer }) {
  return (
    <Panel title="Seis meses de compras e boletos">
      <View
        className="h-20 flex-row items-end gap-2"
        accessible
        accessibilityLabel={`Compras por mês, de junho a novembro: ${customer.purchases.join(", ")}. Dados de exemplo.`}
      >
        {customer.purchases.map((height, index) => (
          <View
            key={index}
            className="flex-1 rounded-sm bg-azul"
            style={{ height: `${height}%` }}
          />
        ))}
      </View>
      <View testID="rhythm-months" className="flex-row gap-2">
        {["jun", "jul", "ago", "set", "out", "nov"].map((month) => (
          <Text
            key={month}
            className="flex-1 text-center font-sans text-xs text-ink-muted"
          >
            {month}
          </Text>
        ))}
      </View>
      <Copy>Junho a novembro · regra ilustrativa de ritmo.</Copy>
      <View className="gap-0.5">
        <Text className="font-display-semibold text-xs text-ink-muted">
          Vencido hoje
        </Text>
        <Text className="font-display-semibold text-base text-ink">
          {money(customer.overdue)}
        </Text>
      </View>
    </Panel>
  );
}
