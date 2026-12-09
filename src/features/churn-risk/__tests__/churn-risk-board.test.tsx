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
      /5 clientes · 3 alto · 2 médio · calculado em 23\/11\/2026 por regra provisória/,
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
    ["Alto", 3],
    ["Médio", 2],
  ])("keeps only the %s band, %i customers", async (band, count) => {
    await renderExample();

    await fireEvent.press(screen.getByRole("radio", { name: band }));

    expect(screen.getAllByTestId("churn-risk-row")).toHaveLength(count);
  });

  it("groups the customers by seller, each group saying how many are off rhythm", async () => {
    await renderExample();

    expect(groups()).toHaveLength(5);
    const first = within(groups()[0]!);
    expect(first.getByRole("header", { name: "Patrícia" })).toBeOnTheScreen();
    expect(first.getByText("1 cliente fora do ritmo")).toBeOnTheScreen();
    expect(first.getByText("Construtora Exemplo")).toBeOnTheScreen();
    expect(
      first.getByText("comprou 60% menos nos últimos 3 meses"),
    ).toBeOnTheScreen();
    expect(first.getByTestId("risk-band-badge")).toBeOnTheScreen();
  });

  it("lists every customer in one flat list when asked", async () => {
    await renderExample();

    await fireEvent.press(
      within(screen.getByLabelText("Agrupar")).getByRole("radio", {
        name: "Todos",
      }),
    );

    expect(screen.queryAllByTestId("seller-group")).toHaveLength(0);
    expect(screen.getAllByTestId("churn-risk-row")).toHaveLength(5);
  });

  it("offers to talk to the seller about their customers, sending nothing", async () => {
    await renderExample();
    const first = within(groups()[0]!);

    await fireEvent.press(
      first.getByRole("button", { name: "Falar com Patrícia sobre o cliente" }),
    );

    expect(first.getByTestId("contact-note")).toHaveTextContent(
      /Demonstração: nada é enviado\./,
    );
    expect(first.getByTestId("contact-note")).toHaveTextContent(
      /Construtora Exemplo/,
    );
  });

  it("closes the note when pressed again", async () => {
    await renderExample();
    const first = within(groups()[0]!);
    const button = first.getByRole("button", {
      name: "Falar com Patrícia sobre o cliente",
    });

    await fireEvent.press(button);
    await fireEvent.press(button);

    expect(first.queryByTestId("contact-note")).not.toBeOnTheScreen();
  });

  it("opens the customer's record from its row", async () => {
    const onOpenExample = await renderExample();

    await fireEvent.press(
      screen.getByRole("button", {
        name: /^Ver ficha de Construtora Exemplo$/,
      }),
    );

    expect(onOpenExample).toHaveBeenCalledWith("sample-customer-001");
  });

  it("states the band in words, not by color alone", async () => {
    await renderExample();

    expect(
      within(groups()[0]!).getByTestId("risk-band-badge", HIDDEN),
    ).toHaveTextContent(/Alto/);
  });
});
