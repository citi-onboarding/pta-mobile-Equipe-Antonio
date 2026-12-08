import { fireEvent, renderWithProviders, screen } from "@test/render";
import { OrdersScreen } from "../orders-screen";

it("filters orders and opens an illustrative detail", async () => {
  await renderWithProviders(<OrdersScreen />);
  await fireEvent.press(
    screen.getByRole("radio", { name: "Aguardando financeiro" }),
  );
  expect(screen.queryByText("Construtora Horizonte Exemplo")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Ver pedido" }));
  expect(screen.getByText("Itens do pedido")).toBeOnTheScreen();
  expect(screen.getByText("Dados de exemplo")).toBeOnTheScreen();
});
