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

it("shows the customer's status, segment and city as chips under the title", async () => {
  await renderWithProviders(<CustomerSheet code="C0111" onBack={jest.fn()} />);

  const chips = screen.getByTestId("customer-chips");
  expect(chips).toHaveTextContent(/Ativo/);
  expect(chips).toHaveTextContent(/Construção/);
  expect(chips).toHaveTextContent(/Recife\/PE/);
});

it("labels the six months under the purchase bars", async () => {
  await renderWithProviders(
    <CustomerSheet code="sample-customer-001" onBack={jest.fn()} />,
  );

  expect(screen.getByTestId("rhythm-months")).toHaveTextContent(
    /jun.*jul.*ago.*set.*out.*nov/i,
  );
});

it("goes back with a link named after the list", async () => {
  const onBack = jest.fn();
  await renderWithProviders(<CustomerSheet code="C0111" onBack={onBack} />);

  await fireEvent.press(
    screen.getByRole("link", { name: "Voltar para Clientes" }),
  );

  expect(onBack).toHaveBeenCalled();
});
