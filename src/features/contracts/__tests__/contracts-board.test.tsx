import { renderWithProviders, screen, within } from "@test/render";

import { ContractsScreen } from "../contracts-screen";

describe("board layout of the contracts list", () => {
  it("counts the contracts by situation in four cards", async () => {
    await renderWithProviders(<ContractsScreen />);

    const counters = screen.getAllByTestId("contract-counter");
    expect(counters).toHaveLength(4);
    expect(within(counters[0]!).getByText("3")).toBeOnTheScreen();
    expect(within(counters[0]!).getByText("Todos")).toBeOnTheScreen();
    expect(within(counters[1]!).getByText("1")).toBeOnTheScreen();
    expect(within(counters[1]!).getByText("Aviso próximo")).toBeOnTheScreen();
  });

  it("orders the contracts by the notice deadline", async () => {
    await renderWithProviders(<ContractsScreen />);

    const names = screen
      .getAllByTestId("contract-card")
      .map((card) => within(card).getAllByRole("header")[0]!.props.children);
    expect(names).toEqual([
      "Instalações Ponte Exemplo",
      "Construtora Horizonte Exemplo",
      "Elétrica Farol Exemplo",
    ]);
  });

  it("flags an amendment with its own chip", async () => {
    await renderWithProviders(<ContractsScreen />);

    expect(screen.getAllByText("Aditivo")).toHaveLength(1);
  });
});
