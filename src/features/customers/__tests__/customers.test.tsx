import { fireEvent, renderWithProviders, screen } from "@test/render";
import { CustomerSheet } from "../screens";

it("opens a risk example in the rhythm view and makes the order action demonstrative", async () => {
  await renderWithProviders(
    <CustomerSheet code="sample-customer-001" onBack={jest.fn()} />,
  );
  expect(screen.getByText("Seis meses de compras e boletos")).toBeOnTheScreen();
  expect(screen.getByText("Dados de exemplo")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Novo pedido" }));
  expect(
    screen.getByText("Demonstração. Nenhum pedido foi criado."),
  ).toBeOnTheScreen();
});
