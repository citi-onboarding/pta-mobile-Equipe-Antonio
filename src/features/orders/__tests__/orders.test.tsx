import { fireEvent, renderWithProviders, screen } from "@test/render";
import { OrdersScreen } from "../orders-screen";

const STATUSES = [
  "Todos os status",
  "Rascunho",
  "Enviando",
  "Enviado ao ERP",
  "Erro de envio",
  "Bloqueado por crédito",
  "Aguardando financeiro",
  "Aprovado",
  "Recusado",
];

it("filters orders by status and opens an illustrative detail", async () => {
  await renderWithProviders(<OrdersScreen />);
  await fireEvent.press(
    screen.getByRole("button", { name: "Status: Todos os status" }),
  );
  await fireEvent.press(
    screen.getByRole("radio", { name: "Aguardando financeiro" }),
  );
  expect(screen.queryByText("Comercial Arcoverde Ltda")).toBeNull();
  await fireEvent.press(screen.getByRole("link", { name: "Ver pedido" }));
  expect(screen.getByText("Itens do pedido")).toBeOnTheScreen();
  expect(screen.getByText("Dados de exemplo")).toBeOnTheScreen();
});

it("offers the eight order statuses of the portal in the status list", async () => {
  await renderWithProviders(<OrdersScreen />);
  await fireEvent.press(
    screen.getByRole("button", { name: "Status: Todos os status" }),
  );

  expect(
    screen
      .getAllByRole("radio")
      .map((option) => option.props.accessibilityLabel),
  ).toEqual(STATUSES);
});

it("introduces the list as the web does", async () => {
  await renderWithProviders(<OrdersScreen />);

  expect(screen.getByText("Pedidos · atualizado em 07/12")).toBeOnTheScreen();
  expect(
    screen.getByText(
      "Acompanhe os pedidos da equipe, o status de cada um e o número no ERP.",
    ),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("Dados de exemplo · estes pedidos não vêm do servidor."),
  ).toBeOnTheScreen();
  expect(
    screen.getByPlaceholderText("Nome ou código do cliente"),
  ).toBeOnTheScreen();
  expect(screen.getByPlaceholderText("Código, ex.: V001")).toBeOnTheScreen();
  expect(
    screen.getByText(
      "Escolha o nome de um cliente para ver só os pedidos dele:",
    ),
  ).toBeOnTheScreen();
});

it("filters by seller code and by choosing a customer name", async () => {
  await renderWithProviders(<OrdersScreen />);

  await fireEvent.changeText(screen.getByLabelText("Vendedor"), "V002");
  expect(screen.queryByText("Construtora Salgueiro Ltda")).toBeNull();
  expect(
    screen.getAllByText("Comercial Arcoverde Ltda").length,
  ).toBeGreaterThan(0);

  await fireEvent.press(screen.getByRole("button", { name: "Limpar filtros" }));
  await fireEvent.press(
    screen.getAllByRole("link", {
      name: "Só pedidos de Comercial Sirinhaém ME",
    })[0]!,
  );
  expect(screen.queryByText("Comercial Arcoverde Ltda")).toBeNull();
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

  expect(screen.getByText("Página 1 de 3")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Próxima" }));
  expect(screen.getByText("Página 2 de 3")).toBeOnTheScreen();
});
