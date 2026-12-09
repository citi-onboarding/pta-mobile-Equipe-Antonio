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
} from "@/shared/components/manager-page";
import { searchText } from "@/shared/utils/search-text";
import {
  customers,
  money,
  riskExamples,
  type SampleCustomer,
} from "./sample-data";

const tryWords = ["Aracati", "Construtora", "Mossoró", "Ltda"] as const;

export function CustomersScreen({
  onOpen,
}: {
  onOpen: (code: string) => void;
}) {
  const [search, setSearch] = useState("");
  const searching = search.trim().length >= 2;
  const results = searching
    ? customers.filter(({ name, code, cnpj }) =>
        searchText(`${name} ${code} ${cnpj}`).includes(searchText(search)),
      )
    : [];
  return (
    <ManagerPage
      eyebrow="Cadastro · situação em 07/12"
      title="Clientes"
      description="Busque um cliente para ver a ficha, o limite disponível e os títulos vencidos."
    >
      <ExampleNotice />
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
          ? "Digite ao menos 2 letras do nome, código ou CNPJ."
          : results.length
            ? results.length === 1
              ? "1 resultado"
              : `${results.length} resultados`
            : "Nenhum cliente encontrado."}
      </Copy>
      {results.map((customer) => (
        <Panel key={customer.code} title={customer.name}>
          <StatusChip
            tone={customer.status === "Ativo" ? "ok" : "bad"}
            label={customer.status}
          />
          <Copy>
            {customer.code} · CNPJ {customer.cnpj}
          </Copy>
          <Copy>
            {customer.city} · Carteira de {customer.seller}
          </Copy>
          <Button
            variant="secondary"
            label="Ver ficha"
            accessibilityLabel={`Ver ficha de ${customer.name}`}
            onPress={() => onOpen(customer.code)}
          />
        </Panel>
      ))}
    </ManagerPage>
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
  return (
    <ManagerPage
      eyebrow="Ficha do cliente"
      title={customer.name}
      description={`${customer.segment} · Carteira de ${customer.seller}`}
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Voltar para Clientes"
        onPress={onBack}
        className="min-h-11 justify-center self-start"
      >
        <Text className="font-display-semibold text-base text-azul">
          ‹ Clientes
        </Text>
      </Pressable>
      <ExampleNotice />
      <View testID="customer-chips" className="flex-row flex-wrap gap-2">
        <StatusChip
          tone={customer.status === "Ativo" ? "ok" : "bad"}
          label={customer.status}
        />
        {[customer.segment, customer.city].map((label) => (
          <View
            key={label}
            className="min-h-[26px] justify-center rounded-full border border-line-forte px-2.5"
          >
            <Text className="font-display-semibold text-[13px] text-ink">
              {label}
            </Text>
          </View>
        ))}
      </View>
      <Panel title="Cadastro">
        <Copy>
          {customer.code} · CNPJ {customer.cnpj} · {customer.city}
        </Copy>
        <Button
          variant="secondary"
          label={
            rhythm ? "Ocultar ritmo de compra" : "Ver ritmo de compra e boletos"
          }
          onPress={() => setRhythm(!rhythm)}
        />
      </Panel>
      {rhythm ? <Rhythm customer={customer} /> : null}
      <Panel title="Limite disponível">
        <Fact label="Limite de crédito">{money(customer.limit)}</Fact>
        <Fact label="Total em aberto">{money(customer.open)}</Fact>
        <Fact label="Limite disponível">
          {money(customer.limit - customer.open)}
        </Fact>
      </Panel>
      <Panel title="Títulos vencidos">
        {customer.overdue ? (
          <>
            <Fact label="Título 80341 · parcela 1">
              {money(customer.overdue)}
            </Fact>
            <Copy>Vencimento em 02/11/2026 · 35 dias de atraso</Copy>
          </>
        ) : (
          <Copy>Nenhum título vencido.</Copy>
        )}
      </Panel>
      <Panel title="Responsável pela carteira">
        <Fact label="Vendedor">{customer.seller}</Fact>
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
      <Fact label="Vencido hoje">{money(customer.overdue)}</Fact>
    </Panel>
  );
}
