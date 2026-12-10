import { renderWithProviders, screen } from "@test/render";

import { ContractsScreen } from "../contracts-screen";

describe("contracts screen", () => {
  it("shows the header, the sample notice and no filters", async () => {
    await renderWithProviders(<ContractsScreen />);

    expect(
      screen.getByText("CONTRATOS · SITUAÇÃO EM 07/12/2026"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Contratos inventados")).toBeOnTheScreen();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText(/contrato\(s\)/)).toBeNull();
  });

  it("describes each card with number, name and situation", async () => {
    await renderWithProviders(<ContractsScreen />);

    expect(
      screen.getByLabelText(
        "Contrato CF-2025-006, Construtora Exemplo Pi Ltda, situação: Avisar até 18/12/2026",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText(
        "Contrato CF-2024-044, Construtora Exemplo Dezesseis Ltda, situação: Prazo de aviso vencido 09/11/2026",
      ),
    ).toBeOnTheScreen();
  });

  it("marks only the active addenda", async () => {
    await renderWithProviders(<ContractsScreen />);

    expect(screen.getAllByText("Ativo")).toHaveLength(2);
  });
});
