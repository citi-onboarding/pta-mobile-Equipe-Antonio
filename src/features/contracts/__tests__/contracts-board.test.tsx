import { renderWithProviders, screen, within } from "@test/render";

import { ContractsScreen } from "../contracts-screen";

describe("board layout of the contracts list", () => {
  it("counts the contracts by situation in four cards", async () => {
    await renderWithProviders(<ContractsScreen />);

    const counters = screen.getAllByTestId("contract-counter");
    expect(counters).toHaveLength(4);
    const expected = [
      ["Prazo de aviso vencido", "1"],
      ["Avisar em até 30 dias", "2"],
      ["Em dia", "3"],
      ["Vencido", "1"],
    ];
    expected.forEach(([label, count], index) => {
      expect(within(counters[index]!).getByText(label!)).toBeOnTheScreen();
      expect(within(counters[index]!).getByText(count!)).toBeOnTheScreen();
    });
  });

  it("orders the contracts by the notice deadline", async () => {
    await renderWithProviders(<ContractsScreen />);

    const names = screen
      .getAllByTestId("contract-card")
      .map((card) => within(card).getAllByRole("header")[0]!.props.children);
    expect(names).toEqual([
      "Instalações Exemplo Dezoito ME",
      "Construtora Exemplo Dezesseis Ltda",
      "Construtora Exemplo Pi Ltda",
      "Revenda Exemplo Dezenove Ltda",
      "Comercial Exemplo Alfa S.A.",
      "Elétrica Exemplo Catorze ME",
      "Construtora Exemplo Quinze EIRELI",
    ]);
  });

  it("shows the situation chip of each card", async () => {
    await renderWithProviders(<ContractsScreen />);

    const chips = screen
      .getAllByTestId("contract-situation")
      .map((chip) => within(chip).getAllByText(/.+/)[0]!.props.children);
    expect(chips).toEqual([
      "Vencido",
      "Prazo de aviso vencido",
      "Avisar até",
      "Avisar até",
      "Em dia",
      "Em dia",
      "Em dia",
    ]);
  });
});
