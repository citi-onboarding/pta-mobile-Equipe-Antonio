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

it("shows the status and overdue chips and the register facts", async () => {
  await renderWithProviders(<CustomerSheet code="EX-111" onBack={jest.fn()} />);

  const chips = screen.getByTestId("customer-chips");
  expect(chips).toHaveTextContent(/Ativo/);
  expect(chips).toHaveTextContent(/Títulos vencidos/);
  const facts = screen.getByTestId("customer-facts");
  expect(facts).toHaveTextContent(/Construção/);
  expect(facts).toHaveTextContent(/Teresina\/PI/);
  expect(facts).toHaveTextContent(/Helena Duarte/);
});

it("breaks the limit down so that open, overdue and available add up", async () => {
  await renderWithProviders(<CustomerSheet code="EX-111" onBack={jest.fn()} />);

  expect(screen.getByText(/292\.500,00/)).toBeOnTheScreen();
  expect(screen.getByText(/99\.187,51/)).toBeOnTheScreen();
  expect(screen.getByText(/9\.827,21/)).toBeOnTheScreen();
  expect(screen.getByText(/183\.485,28/)).toBeOnTheScreen();
});

it("lists the overdue titles with the days late", async () => {
  await renderWithProviders(<CustomerSheet code="EX-111" onBack={jest.fn()} />);

  expect(screen.getByText("901556")).toBeOnTheScreen();
  expect(screen.getByText("19/09/2026")).toBeOnTheScreen();
  expect(screen.getByText("79 dias")).toBeOnTheScreen();
  expect(screen.getByText(/4\.355,08/)).toBeOnTheScreen();
});

it("shows no overdue chip and an empty note when nothing is overdue", async () => {
  await renderWithProviders(<CustomerSheet code="EX-023" onBack={jest.fn()} />);

  expect(screen.getByTestId("customer-chips")).not.toHaveTextContent(
    /Títulos vencidos/,
  );
  expect(screen.getByText("Nenhum título vencido.")).toBeOnTheScreen();
});

it("labels the six months under the purchase bars", async () => {
  await renderWithProviders(
    <CustomerSheet code="sample-customer-001" onBack={jest.fn()} />,
  );

  expect(screen.getByTestId("rhythm-months")).toHaveTextContent(
    /jul.*ago.*set.*out.*nov/i,
  );
});

it("goes back with a link named after the list", async () => {
  const onBack = jest.fn();
  await renderWithProviders(<CustomerSheet code="EX-111" onBack={onBack} />);

  await fireEvent.press(
    screen.getByRole("link", { name: "Voltar para Clientes" }),
  );

  expect(onBack).toHaveBeenCalled();
});

it("glows the available amount and keeps open apart from available", async () => {
  await renderWithProviders(<CustomerSheet code="EX-111" onBack={jest.fn()} />);

  const amount = screen.getByTestId("credit-available");
  expect(amount).toHaveStyle({ textShadowRadius: 12 });
  const segment = screen.getByTestId("credit-available-segment");
  expect(segment).toHaveStyle({ shadowRadius: 6 });
});
