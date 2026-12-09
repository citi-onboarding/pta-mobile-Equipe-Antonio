import { renderWithProviders, screen } from "@test/render";

import { TriageScreen } from "../triage-screen";

describe("board layout of the triage", () => {
  it("says an assistant reads the document and people confirm the result", async () => {
    await renderWithProviders(<TriageScreen />);

    expect(screen.getByTestId("ai-notice")).toHaveTextContent(
      /leitura assistida/i,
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
});
