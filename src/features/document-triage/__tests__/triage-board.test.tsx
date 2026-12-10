import { fireEvent, renderWithProviders, screen } from "@test/render";

import { TriageScreen } from "../triage-screen";

describe("board layout of the triage", () => {
  it("says the result is an AI suggestion and nothing was recorded", async () => {
    await renderWithProviders(<TriageScreen />);

    expect(screen.getByTestId("ai-notice")).toHaveTextContent(
      /sugestão da IA/i,
    );
  });

  it("offers a dashed drop area with the accepted file", async () => {
    await renderWithProviders(<TriageScreen />);

    expect(
      screen.getByText("Documento em PDF · Toque para escolher o arquivo"),
    ).toBeOnTheScreen();
    expect(screen.getByText("PDF de até 10 MB")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Enviar" })).toBeOnTheScreen();
  });

  it("lists previous triages with type, client and links only when a result exists", async () => {
    await renderWithProviders(<TriageScreen />);

    expect(screen.getAllByText("Cliente não identificado")).toHaveLength(3);
    expect(
      screen.getByText("Indústria Exemplo Vinte (EX-C-9100)"),
    ).toBeOnTheScreen();
    for (const kind of ["Pedido", "Contrato", "Outro", "Não lido", "Falha"])
      expect(screen.getByText(kind)).toBeOnTheScreen();
    expect(screen.getAllByRole("link", { name: /Ver resultado/ })).toHaveLength(
      4,
    );
    expect(screen.getAllByRole("link", { name: /Baixar PDF/ })).toHaveLength(4);
  });

  it("opens the result of a contract with reason, observations and numbered steps", async () => {
    await renderWithProviders(<TriageScreen />);
    await fireEvent.press(
      screen.getByRole("link", {
        name: "Ver resultado de Contrato de fornecimento - exemplo.pdf",
      }),
    );

    expect(screen.getByText("Resultado da triagem")).toBeOnTheScreen();
    expect(
      screen.getByText("Contrato · Cliente não identificado"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Motivo")).toBeOnTheScreen();
    expect(screen.getByText("Observações")).toBeOnTheScreen();
    expect(screen.getByText("Passos da análise")).toBeOnTheScreen();
    expect(screen.getByText("3")).toBeOnTheScreen();
  });
});
