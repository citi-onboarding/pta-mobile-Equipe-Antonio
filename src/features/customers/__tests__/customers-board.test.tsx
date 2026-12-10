import { fireEvent, renderWithProviders, screen } from "@test/render";

import { CustomersScreen } from "../screens";

describe("board layout of the customers search", () => {
  it("shows the register eyebrow with the date and a hint before any search", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);

    expect(screen.getByText("Cadastro · situação em 07/12")).toBeOnTheScreen();
    expect(
      screen.getByText("Digite ao menos 2 letras do nome, código ou cidade."),
    ).toBeOnTheScreen();
    expect(screen.queryByText("Construtora Exemplo Pi Ltda")).toBeNull();
  });

  it("lists results only from two characters", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);
    const field = screen.getByLabelText("Buscar cliente");

    await fireEvent.changeText(field, "C");
    expect(screen.queryByText("Construtora Exemplo Pi Ltda")).toBeNull();

    await fireEvent.changeText(field, "Exemplo Pi");
    expect(screen.getByText("Construtora Exemplo Pi Ltda")).toBeOnTheScreen();
    expect(screen.getByText("1 cliente encontrado")).toBeOnTheScreen();
  });

  it("offers words to try, and one fills the search", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);

    expect(screen.getByText("Experimente:")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Construtora" }));

    expect(screen.getByLabelText("Buscar cliente").props.value).toBe(
      "Construtora",
    );
    expect(screen.getByText("Construtora Exemplo Pi Ltda")).toBeOnTheScreen();
    expect(screen.getByText("Construtora Exemplo Rô Ltda")).toBeOnTheScreen();
    expect(screen.getByText("4 clientes encontrados")).toBeOnTheScreen();
  });

  it("finds customers by city without caring about accents", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);

    await fireEvent.changeText(
      screen.getByLabelText("Buscar cliente"),
      "mossoro",
    );

    expect(screen.getByText("Elétrica Exemplo Sigma Ltda")).toBeOnTheScreen();
  });

  it("shows each result as a card with status chips, code, city and seller", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);
    await fireEvent.changeText(
      screen.getByLabelText("Buscar cliente"),
      "Exemplo Pi",
    );

    expect(screen.getByText("Ativo")).toBeOnTheScreen();
    expect(screen.getByText("Títulos vencidos")).toBeOnTheScreen();
    expect(
      screen.getByText("EX-111 · CNPJ 90.512.207/0001-00"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Teresina/PI")).toBeOnTheScreen();
    expect(screen.getByText("Vendedor: Helena Duarte")).toBeOnTheScreen();
  });

  it("opens the sheet when any part of the card is pressed", async () => {
    const onOpen = jest.fn();
    await renderWithProviders(<CustomersScreen onOpen={onOpen} />);
    await fireEvent.changeText(
      screen.getByLabelText("Buscar cliente"),
      "Exemplo Pi",
    );

    await fireEvent.press(screen.getByText("Vendedor: Helena Duarte"));

    expect(onOpen).toHaveBeenCalledWith("EX-111");
  });

  it("says when nothing matches", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText("Buscar cliente"), "zzzz");

    expect(screen.getByText("Nenhum cliente encontrado.")).toBeOnTheScreen();
  });
});
