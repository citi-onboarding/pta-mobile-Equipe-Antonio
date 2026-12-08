import { useState } from "react";
import { Text, View } from "react-native";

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

export function CustomersScreen({
  onOpen,
}: {
  onOpen: (code: string) => void;
}) {
  const [search, setSearch] = useState("");
  const results = customers.filter(({ name, code, cnpj }) =>
    searchText(`${name} ${code} ${cnpj}`).includes(searchText(search)),
  );
  return (
    <ManagerPage
      eyebrow="Cadastro"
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
        <Button
          variant="ghost"
          label="Experimentar Horizonte"
          onPress={() => setSearch("Horizonte")}
        />
      </Panel>
      <Copy>
        {results.length
          ? `${results.length} resultado(s)`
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
      <Button label="Voltar" variant="ghost" onPress={onBack} />
      <ExampleNotice />
      <Panel title="Cadastro">
        <StatusChip
          tone={customer.status === "Ativo" ? "ok" : "bad"}
          label={customer.status}
        />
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
      <Copy>Junho a novembro · regra ilustrativa de ritmo.</Copy>
      <Fact label="Vencido hoje">{money(customer.overdue)}</Fact>
    </Panel>
  );
}
