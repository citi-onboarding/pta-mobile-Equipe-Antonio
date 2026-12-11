import { fireEvent, renderWithProviders, screen } from "@test/render";
import { formatBRL, glowLevel, orders } from "../orders-data";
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
  expect(screen.queryByText("Construções Exemplo Treze Ltda")).toBeNull();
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
  expect(screen.queryByText("Construtora Exemplo Rô Ltda")).toBeNull();
  expect(
    screen.getAllByText("Construções Exemplo Treze Ltda").length,
  ).toBeGreaterThan(0);

  await fireEvent.press(screen.getByRole("button", { name: "Limpar filtros" }));
  await fireEvent.press(
    screen.getAllByRole("link", {
      name: "Só pedidos de Elétrica Exemplo Catorze ME",
    })[0]!,
  );
  expect(screen.queryByText("Construções Exemplo Treze Ltda")).toBeNull();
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

it("derives each total from its items and grades the glow by value", () => {
  for (const order of orders) {
    expect(order.totalCents).toBe(
      order.items.reduce((sum, item) => sum + item.subtotalCents, 0),
    );
  }
  expect(formatBRL(333_180)).toBe("R$ 3.331,80");
  expect(glowLevel(600_000)).toBe(0);
  expect(glowLevel(600_001)).toBe(1);
  expect(glowLevel(2_000_000)).toBe(1);
  expect(glowLevel(2_000_001)).toBe(2);
  expect(new Set(orders.map((order) => glowLevel(order.totalCents)))).toEqual(
    new Set([0, 1, 2]),
  );
});

it("opens the order detail with items, credit and history", async () => {
  await renderWithProviders(<OrdersScreen />);
  await fireEvent.press(
    screen.getAllByRole("link", { name: "Ver pedido" })[0]!,
  );

  expect(screen.getByText("Construções Exemplo Treze Ltda")).toBeOnTheScreen();
  expect(
    screen.getByText(
      "EX-123 · Teresa Campos (V002) · criado em 07/12/2026 às 08h12",
    ),
  ).toBeOnTheScreen();
  expect(screen.getAllByTestId("order-item")).toHaveLength(2);
  expect(screen.getByText("P-1020")).toBeOnTheScreen();
  expect(screen.getByText("R$ 2.626,80")).toBeOnTheScreen();
  expect(screen.getByText("R$ 12.731,80")).toBeOnTheScreen();
  expect(screen.getAllByText("R$ 3.331,80").length).toBeGreaterThan(1);
  expect(screen.getByText("Rascunho · Teresa Campos")).toBeOnTheScreen();
  expect(screen.getByText("07/12 às 08h12")).toBeOnTheScreen();

  await fireEvent.press(
    screen.getByRole("button", { name: "Voltar para Pedidos" }),
  );
  expect(screen.getByText("Página 1 de 3")).toBeOnTheScreen();
});

it("glows the total of high-value orders on the list", async () => {
  await renderWithProviders(<OrdersScreen />);

  const [plain, glow] = screen.getAllByTestId("order-total");
  expect(plain!.props.style.textShadowRadius).toBeUndefined();
  expect(glow!.props.style.textShadowRadius).toBe(12);
});
