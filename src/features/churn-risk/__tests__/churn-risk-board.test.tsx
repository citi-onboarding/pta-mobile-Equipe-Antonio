import { fireEvent, renderWithProviders, screen, within } from "@test/render";

import { ChurnRiskScreen } from "../index";

const HIDDEN = { includeHiddenElements: true };

async function renderExample(onOpenExample = jest.fn()) {
  await renderWithProviders(
    <ChurnRiskScreen onBack={jest.fn()} onOpenExample={onOpenExample} />,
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
      first.getByRole("header", { name: "Rodrigo Albuquerque" }),
    ).toBeOnTheScreen();
    expect(first.getByText("4 clientes fora do ritmo")).toBeOnTheScreen();
    expect(first.getByText("Comercial Sobral S.A.")).toBeOnTheScreen();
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
      first.getByRole("button", { name: "Falar com Rodrigo sobre os 4" }),
    );

    expect(first.getByTestId("contact-note")).toHaveTextContent(
      /Demonstração: nada é enviado\./,
    );
    expect(first.getByTestId("contact-note")).toHaveTextContent(
      /Comercial Sobral S\.A\./,
    );
  });

  it("closes the note when pressed again", async () => {
    await renderExample();
    const first = within(groups()[0]!);
    const button = first.getByRole("button", {
      name: "Falar com Rodrigo sobre os 4",
    });

    await fireEvent.press(button);
    await fireEvent.press(button);

    expect(first.queryByTestId("contact-note")).not.toBeOnTheScreen();
  });

  it("opens the customer's record from its row", async () => {
    const onOpenExample = await renderExample();

    await fireEvent.press(
      screen.getByRole("button", {
        name: /^Ver ficha de Comercial Sobral S\.A\.$/,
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
    await renderExample();

    await fireEvent.press(
      within(groups()[0]!).getByRole("button", {
        name: "Falar com Rodrigo sobre os 4",
      }),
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
    await fireEvent.press(screen.getByRole("radio", { name: "Marcos Viana" }));

    expect(screen.getByTestId("visible-count")).toHaveTextContent("3 clientes");
    expect(groups()).toHaveLength(1);
  });
});
