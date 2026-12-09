import { fireEvent, renderWithProviders, screen } from "@test/render";

import { CustomersScreen } from "../screens";

describe("board layout of the customers search", () => {
  it("shows the register eyebrow with the date and a hint before any search", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);

    expect(screen.getByText("Cadastro · situação em 07/12")).toBeOnTheScreen();
    expect(
      screen.getByText("Digite ao menos 2 letras do nome, código ou CNPJ."),
    ).toBeOnTheScreen();
    expect(screen.queryByText("Construtora Horizonte Exemplo")).toBeNull();
  });

  it("lists results only from two characters", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);
    const field = screen.getByLabelText("Buscar cliente");

    await fireEvent.changeText(field, "C");
    expect(screen.queryByText("Construtora Horizonte Exemplo")).toBeNull();

    await fireEvent.changeText(field, "Con");
    expect(screen.getByText("Construtora Horizonte Exemplo")).toBeOnTheScreen();
    expect(screen.getByText("1 resultado")).toBeOnTheScreen();
  });

  it("offers words to try, and one fills the search", async () => {
    await renderWithProviders(<CustomersScreen onOpen={jest.fn()} />);

    expect(screen.getByText("Experimente:")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Construtora" }));

    expect(screen.getByLabelText("Buscar cliente").props.value).toBe(
      "Construtora",
    );
    expect(screen.getByText("Construtora Horizonte Exemplo")).toBeOnTheScreen();
  });
});
