import { fireEvent, renderWithProviders, screen } from "@test/render";
import { ContractsScreen } from "../contracts-screen";

it("lists illustrative contracts with the selected status and its notice deadline", async () => {
  await renderWithProviders(<ContractsScreen />);
  await fireEvent.press(screen.getByRole("radio", { name: "Aviso próximo" }));
  expect(screen.getByText("10/12/2026")).toBeOnTheScreen();
  expect(screen.queryByText("Elétrica Farol Exemplo")).toBeNull();
  expect(screen.getByText("Dados de exemplo")).toBeOnTheScreen();
});
