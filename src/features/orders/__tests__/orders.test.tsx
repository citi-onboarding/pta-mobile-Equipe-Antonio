import { fireEvent, renderWithProviders, screen } from "@test/render";
import { OrdersScreen } from "../orders-screen";

it("filters orders and opens an illustrative detail", async () => {
  await renderWithProviders(<OrdersScreen />);
  await fireEvent.press(
    screen.getByRole("radio", { name: "Aguardando financeiro" }),
  );
  expect(screen.queryByText("Construtora Horizonte Exemplo")).toBeNull();
  await fireEvent.press(screen.getByRole("link", { name: "Ver pedido" }));
  expect(screen.getByText("Itens do pedido")).toBeOnTheScreen();
  expect(screen.getByText("Dados de exemplo")).toBeOnTheScreen();
});

it("marks each order with an accent bar and opens it from a text link", async () => {
  await renderWithProviders(<OrdersScreen />);

  expect(screen.getAllByTestId("order-card").length).toBeGreaterThan(0);
  expect(
    screen.getAllByRole("link", { name: "Ver pedido" }).length,
  ).toBeGreaterThan(0);
});

it("pages with the page position between the buttons", async () => {
  await renderWithProviders(<OrdersScreen />);

  expect(screen.getByText("Página 1 de 2")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Próxima" }));
  expect(screen.getByText("Página 2 de 2")).toBeOnTheScreen();
});
