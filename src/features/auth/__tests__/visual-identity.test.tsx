import { fireEvent, renderWithProviders, screen } from "@test/render";

import { LoginScreen, SessionFeedback } from "../index";

function classesAbove(title: ReturnType<typeof screen.getByText>) {
  const classes: string[][] = [];
  for (let parent = title.parent; parent; parent = parent.parent) {
    if (typeof parent.props.className === "string") {
      classes.push(parent.props.className.split(/\s+/));
    }
  }
  return classes;
}

function expectDistriLuxLayout(title: ReturnType<typeof screen.getByText>) {
  expect(title.props.className.split(/\s+/)).toContain("font-display");

  const classesByAncestor: string[][] = [];
  for (let parent = title.parent; parent; parent = parent.parent) {
    if (typeof parent.props.className === "string") {
      classesByAncestor.push(parent.props.className.split(/\s+/));
    }
  }

  expect(classesByAncestor).toEqual(
    expect.arrayContaining([
      expect.arrayContaining(["flex-1", "bg-surface"]),
      expect.arrayContaining([
        "w-full",
        "max-w-md",
        "rounded-lg",
        "border",
        "border-line",
        "bg-surface-raised",
        "p-6",
      ]),
    ]),
  );
}

describe("Auth visual identity", () => {
  it("presents one accessible DistriLux logo at sign-in", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(screen.queryAllByRole("image")).toHaveLength(1);
    expect(screen.getByRole("image", { name: "DistriLux" })).toBeOnTheScreen();
    expect(screen.queryByText("DistriLux")).not.toBeOnTheScreen();
  });

  it("leads with the manager's heading on the page, without a panel or an Entrar title", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    const heading = screen.getByRole("header", {
      name: "Sua pauta da semana, onde você estiver.",
    });
    expect(heading.props.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["font-display-extrabold", "text-[30px]"]),
    );
    const above = classesAbove(heading);
    expect(above).toEqual(
      expect.arrayContaining([
        expect.arrayContaining(["flex-1", "bg-surface"]),
      ]),
    );
    expect(above.flat()).not.toContain("bg-surface-raised");
    expect(
      screen.queryByRole("header", { name: "Entrar" }),
    ).not.toBeOnTheScreen();
    expect(screen.getByText("Comercial · Gerência")).toBeOnTheScreen();
  });

  it("explains where the credentials come from and who to ask for a password", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(
      screen.getByText(
        "Use o mesmo e-mail e senha do portal. Esqueceu a senha? Fale com a TI.",
      ),
    ).toBeOnTheScreen();
  });

  it("draws the city scene across the foot of the page", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    expect(
      screen.getByTestId("login-scene", { includeHiddenElements: true }),
    ).toBeOnTheScreen();
  });

  it("uses the v2 page and field borders at sign-in", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);

    for (const label of ["E-mail", "Senha"]) {
      const field = screen.getByLabelText(label);
      expect(field.props.className.split(/\s+/)).toContain("border-line-forte");
      expect(screen.getByText(label).props.className.split(/\s+/)).toEqual(
        expect.arrayContaining([
          "font-display-semibold",
          "text-[13px]",
          "leading-4",
        ]),
      );
    }
  });

  it("styles the existing sign-in alert with the critical tone", async () => {
    await renderWithProviders(<LoginScreen onSignIn={jest.fn()} />);
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    const alert = screen.getByRole("alert");
    expect(alert.props.className.split(/\s+/)).toContain("text-bad");
  });

  it("uses the v2 page, panel, and title for session feedback", async () => {
    await renderWithProviders(
      <SessionFeedback status="offline" onRetry={jest.fn()} />,
    );

    expectDistriLuxLayout(screen.getByRole("alert", { name: "Sem conexão" }));
  });
});
