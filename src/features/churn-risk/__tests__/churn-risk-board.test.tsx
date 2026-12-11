import { Linking } from "react-native";

import { fireEvent, renderWithProviders, screen, within } from "@test/render";

import { ChurnRiskScreen } from "../index";
import { sampleChurnRiskSource } from "../source";

const HIDDEN = { includeHiddenElements: true };

async function renderExample(onOpenExample = jest.fn()) {
  await renderWithProviders(
    <ChurnRiskScreen
      source={sampleChurnRiskSource}
      onBack={jest.fn()}
      onOpenExample={onOpenExample}
    />,
  );
  await screen.findByTestId("risk-summary");
  return onOpenExample;
}

const groups = () => screen.getAllByTestId("seller-group");

describe("board layout of the at-risk list", () => {
  it("summarizes the list in one line under the title", async () => {
    await renderExample();

    const summary = screen.getByTestId("risk-summary");
    expect(summary).toHaveTextContent(
      /14 clientes · 8 alto · 6 médio · calculado em 07\/12 por regra provisória, do maior para o menor faturamento em 12 meses/,
    );
  });

  it("chooses the risk band in one segmented control", async () => {
    await renderExample();

    const segments = within(screen.getByTestId("band-segments"));
    expect(
      segments
        .getAllByRole("radio")
        .map((radio) => radio.props.accessibilityLabel),
    ).toEqual(["Todas", "Alto", "Médio"]);
    expect(segments.getByRole("radio", { name: "Todas" })).toBeChecked();
  });

  it.each([
    ["Alto", 8],
    ["Médio", 6],
  ])("keeps only the %s band, %i customers", async (band, count) => {
    await renderExample();

    await fireEvent.press(screen.getByRole("radio", { name: band }));

    expect(screen.getAllByTestId("churn-risk-row")).toHaveLength(count);
  });

  it("groups the customers by seller, each group saying how many are off rhythm", async () => {
    await renderExample();

    expect(groups()).toHaveLength(5);
    const first = within(groups()[0]!);
    expect(
      first.getByRole("header", { name: "Caetano Rocha" }),
    ).toBeOnTheScreen();
    expect(first.getByText("4 clientes fora do ritmo")).toBeOnTheScreen();
    expect(first.getByText("Comercial Exemplo Alfa S.A.")).toBeOnTheScreen();
    expect(
      first.getByText("há 68 dias sem comprar; costumava a cada 8"),
    ).toBeOnTheScreen();
    expect(first.getAllByTestId("risk-band-badge")).toHaveLength(4);
  });

  it("lists every customer in one flat list when asked", async () => {
    await renderExample();

    await fireEvent.press(
      within(screen.getByLabelText("Agrupar")).getByRole("radio", {
        name: "Todos",
      }),
    );

    expect(screen.queryAllByTestId("seller-group")).toHaveLength(0);
    expect(screen.getAllByTestId("churn-risk-row")).toHaveLength(14);
  });

  it("offers to talk to the seller about their customers, sending nothing", async () => {
    await renderExample();
    const first = within(groups()[0]!);

    await fireEvent.press(
      first.getByRole("button", { name: "Falar com Caetano sobre os 4" }),
    );

    expect(screen.getByTestId("message-dialog")).toHaveTextContent(
      /Mensagem para Caetano/,
    );
    expect(screen.getByLabelText("Mensagem para Caetano").props.value).toMatch(
      /Comercial Exemplo Alfa S.A./,
    );
  });

  it("opens the customer's record from its row", async () => {
    const onOpenExample = await renderExample();

    await fireEvent.press(
      screen.getByRole("button", {
        name: /^Ver ficha de Comercial Exemplo Alfa S\.A\.$/,
      }),
    );

    expect(onOpenExample).toHaveBeenCalledWith("sample-customer-001");
  });

  it("states the band in words, not by color alone", async () => {
    await renderExample();

    expect(
      within(groups()[0]!).getAllByTestId("risk-band-badge", HIDDEN)[0]!,
    ).toHaveTextContent(/Risco alto/);
  });

  it("shows the money already forwarded and one block per customer", async () => {
    await renderExample();

    expect(screen.getByTestId("revenue-blocks")).toHaveTextContent(
      /R\$ 0,00 de R\$ 1\.405\.511,83 faturados em 12 meses já encaminhados aos vendedores/,
    );
    expect(screen.getAllByTestId("revenue-block-high", HIDDEN)).toHaveLength(8);
    expect(screen.getAllByTestId("revenue-block-medium", HIDDEN)).toHaveLength(
      6,
    );
    expect(screen.getByTestId("revenue-blocks")).toHaveTextContent(
      /Cada bloco é um cliente, na largura do que faturou em 12 meses\. Azul claro com brilho: risco alto\. Azul apagado: médio\. Com raio: já encaminhado\./,
    );
    expect(screen.queryByTestId("revenue-block-bolt", HIDDEN)).toBeNull();
  });

  it("counts the revenue as forwarded once the manager talks to a seller", async () => {
    jest.spyOn(Linking, "openURL").mockResolvedValue();
    await renderExample();

    await fireEvent.press(
      within(groups()[0]!).getByRole("button", {
        name: "Falar com Caetano sobre os 4",
      }),
    );
    await fireEvent.press(
      screen.getByRole("button", { name: "Abrir no WhatsApp" }),
    );

    expect(screen.getByTestId("revenue-blocks")).toHaveTextContent(
      /R\$ 556\.216,80 de R\$ 1\.405\.511,83/,
    );
    expect(screen.getAllByTestId("revenue-block-bolt", HIDDEN)).toHaveLength(4);
  });

  it("filters by seller in a select and counts what is left", async () => {
    await renderExample();
    expect(screen.getByTestId("visible-count")).toHaveTextContent(
      "14 clientes",
    );

    await fireEvent.press(
      screen.getByRole("button", { name: "Vendedor: Todos os vendedores" }),
    );
    await fireEvent.press(screen.getByRole("radio", { name: "Vicente Lago" }));

    expect(screen.getByTestId("visible-count")).toHaveTextContent("3 clientes");
    expect(groups()).toHaveLength(1);
  });
});

describe("board layout with portal records", () => {
  const record = (id: string, seller: string, revenue?: number) => ({
    customer: { id, name: `Cliente ${id}`, isActive: true },
    seller: { id: `s-${seller}`, name: seller },
    band: "high" as const,
    reason: `motivo de ${id}`,
    calculatedOn: "2026-12-07",
    ...(revenue === undefined ? {} : { revenue12mCents: revenue }),
  });
  const portalSource = (records: ReturnType<typeof record>[]) => async () => ({
    records,
    rejected: 0,
    isSample: false,
    summary: {
      source: "model" as const,
      scoredOn: "2026-12-07",
      counts: { high: records.length, medium: 0 },
    },
  });

  async function renderPortal(records: ReturnType<typeof record>[]) {
    const onOpenExample = jest.fn();
    await renderWithProviders(
      <ChurnRiskScreen
        source={portalSource(records)}
        onBack={jest.fn()}
        onOpenExample={onOpenExample}
        managerName="Olga Barreto"
      />,
    );
    await screen.findByTestId("risk-summary");
    return onOpenExample;
  }

  it("groups real records by seller and hides the revenue block without revenue", async () => {
    await renderPortal([
      record("a", "Bianca Moura"),
      record("b", "Vicente Lago"),
    ]);

    expect(screen.getAllByTestId("seller-group")).toHaveLength(2);
    expect(screen.getByTestId("risk-summary")).toHaveTextContent(
      /^2 clientes · 2 alto · 0 médio$/,
    );
    expect(screen.getByText("calculado em 07/12/2026")).toBeOnTheScreen();
    expect(screen.queryByText("dados de exemplo")).not.toBeOnTheScreen();
    expect(screen.queryByTestId("revenue-blocks")).not.toBeOnTheScreen();
    expect(screen.getByRole("radio", { name: "Alto" })).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Falar com Bianca sobre o cliente" }),
    ).toBeOnTheScreen();
  });

  it("shows the revenue block when the records carry revenue", async () => {
    await renderPortal([
      record("a", "Bianca Moura", 100_00),
      record("b", "Vicente Lago", 300_00),
    ]);

    expect(screen.getByTestId("revenue-blocks")).toBeOnTheScreen();
  });

  it("keeps real rows out of the customer record, which has only samples", async () => {
    const onOpenExample = await renderPortal([record("a", "Bianca Moura")]);

    expect(
      screen.queryByRole("button", { name: /Ver ficha/ }),
    ).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("churn-risk-row"));
    expect(onOpenExample).not.toHaveBeenCalled();
  });

  it("opens the message to the seller for real records", async () => {
    await renderPortal([record("a", "Bianca Moura")]);

    await fireEvent.press(
      screen.getByRole("button", { name: "Falar com Bianca sobre o cliente" }),
    );

    expect(await screen.findByText(/Revise o texto/)).toBeOnTheScreen();
  });

  it("heads customers without a seller as such and offers no message for them", async () => {
    await renderPortal([
      record("a", "Sem vendedor"),
      record("b", "Bianca Moura"),
      record("c", "Vicente Lago"),
    ]);

    const [none, ...sellers] = groups().map((group) => within(group));
    expect(
      none!.getByRole("header", { name: "Sem vendedor" }),
    ).toBeOnTheScreen();
    expect(none!.getByText("Cliente a")).toBeOnTheScreen();
    expect(none!.queryByRole("button", { name: /Falar com/ })).toBeNull();
    expect(sellers).toHaveLength(2);
    for (const group of sellers) {
      expect(
        group.getByRole("button", { name: /^Falar com/ }),
      ).toBeOnTheScreen();
    }
  });

  it("shows and speaks 'Sem vendedor' in the flat list, not a portfolio", async () => {
    await renderPortal([record("a", "Sem vendedor")]);

    await fireEvent.press(
      within(screen.getByLabelText("Agrupar")).getByRole("radio", {
        name: "Todos",
      }),
    );

    expect(screen.getByText("Sem vendedor")).toBeOnTheScreen();
    expect(screen.queryByText("Carteira de Sem vendedor")).toBeNull();
    expect(screen.getByTestId("churn-risk-row").props.accessibilityLabel).toBe(
      "Cliente a, Sem vendedor, risco Alto, motivo de a, calculado em 07/12/2026",
    );
  });
});
