import { act, fireEvent, renderWithProviders, screen } from "@test/render";
import { TriageScreen } from "../triage-screen";

it("shows a demonstrative result and states that download did not occur", async () => {
  jest.useFakeTimers();
  try {
    await renderWithProviders(<TriageScreen />);
    await fireEvent.press(
      screen.getByRole("button", { name: "Selecionar PDF de exemplo" }),
    );
    await fireEvent.press(
      screen.getByRole("button", { name: "Simular triagem" }),
    );
    expect(screen.getByText("Escaneando o documento…")).toBeOnTheScreen();
    for (let step = 0; step < 3; step += 1)
      await act(async () => jest.advanceTimersByTimeAsync(320));
    expect(screen.getByText("Resultado da triagem")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Baixar PDF" }));
    expect(
      screen.getByText("Demonstração. Nenhum PDF foi baixado."),
    ).toBeOnTheScreen();
  } finally {
    jest.useRealTimers();
  }
});
