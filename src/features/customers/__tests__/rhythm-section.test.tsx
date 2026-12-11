import { fireEvent, renderWithProviders, screen } from "@test/render";
import { buildRhythm } from "../rhythm-data";
import { customers } from "../sample-data";
import { CustomerSheet } from "../screens";

const open = async (code: string) => {
  await renderWithProviders(<CustomerSheet code={code} onBack={jest.fn()} />);
  if (!code.startsWith("sample-"))
    await fireEvent.press(
      screen.getByRole("button", { name: "Ver ritmo de compra e boletos" }),
    );
};

it("connects rhythm, boletos and the favourable point for a late payer", async () => {
  await open("sample-customer-001");

  expect(screen.getByText("Os pontos ligados")).toBeOnTheScreen();
  expect(screen.getByText(/Ritmo:/)).toBeOnTheScreen();
  expect(screen.getByText(/Boletos:.*(Pagou|Sem boletos)/)).toHaveTextContent(
    /vencidos; o mais antigo venceu há \d+ dias\. Pagou \d+ de \d+ boletos com atraso em seis meses\./,
  );
  expect(screen.getByText("Faturado em 12 meses")).toBeOnTheScreen();
  expect(screen.getByText("Vencido hoje")).toBeOnTheScreen();
});

it("summarises the chart in an accessible label", async () => {
  await open("EX-111");

  expect(
    screen.getByLabelText(/compras de .* boletos venceram no período/),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("rhythm-months")).toBeOnTheScreen();
});

it("says there are no overdue boletos for a customer in good standing", async () => {
  await open("EX-023");

  expect(screen.getByText(/Boletos:.*(Pagou|Sem boletos)/)).toHaveTextContent(
    /Sem boletos vencidos./,
  );
});

it("builds a coherent history for every sample customer", () => {
  for (const customer of customers) {
    const rhythm = buildRhythm(customer);
    expect(rhythm.overdueCount).toBe(customer.overdueTitles.length);
    expect(rhythm.paidLate).toBeLessThanOrEqual(rhythm.boletoCount);
    rhythm.purchases.forEach(({ position }) => {
      expect(position).toBeGreaterThanOrEqual(0);
      expect(position).toBeLessThanOrEqual(1);
    });
  }
});
