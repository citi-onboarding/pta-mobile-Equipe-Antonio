import { Linking, Share } from "react-native";

import { fireEvent, renderWithProviders, screen, within } from "@test/render";

import { ChurnRiskScreen } from "../index";
import { sampleChurnRiskSource } from "../source";

const groups = () => screen.getAllByTestId("seller-group");

async function open() {
  await renderWithProviders(
    <ChurnRiskScreen
      source={sampleChurnRiskSource}
      onBack={jest.fn()}
      onOpenExample={jest.fn()}
      managerName="Fernanda Lima"
    />,
  );
  await screen.findByTestId("risk-summary");
  await fireEvent.press(
    within(groups()[0]!).getByRole("button", {
      name: "Falar com Caetano sobre os 4",
    }),
  );
}

describe("message dialog to the seller", () => {
  let openURL: jest.SpyInstance;
  beforeEach(() => {
    openURL = jest.spyOn(Linking, "openURL").mockResolvedValue();
  });
  afterEach(() => jest.restoreAllMocks());

  it("opens with the title, the editable text and the note", async () => {
    await open();

    expect(screen.getByText("Mensagem para Caetano")).toBeOnTheScreen();
    expect(
      screen.getByText("Revise o texto antes de enviar"),
    ).toBeOnTheScreen();
    expect(screen.getByText(/O app não envia nada sozinho/)).toBeOnTheScreen();
    const field = screen.getByLabelText("Mensagem para Caetano");
    expect(field.props.value).toMatch(/^Caetano, estes clientes/);
    expect(field.props.value).toMatch(/Fernanda$/);
  });

  it("opens WhatsApp with the edited text and marks the customers forwarded", async () => {
    await open();
    await fireEvent.changeText(
      screen.getByLabelText("Mensagem para Caetano"),
      "Oi Caetano",
    );

    await fireEvent.press(
      screen.getByRole("button", { name: "Abrir no WhatsApp" }),
    );

    expect(openURL).toHaveBeenCalledWith("https://wa.me/?text=Oi%20Caetano");
    expect(screen.queryByTestId("message-dialog")).not.toBeOnTheScreen();
    expect(screen.getByTestId("revenue-blocks")).toHaveTextContent(
      /R\$ 556\.216,80 de/,
    );
  });

  it("copies the text and says so", async () => {
    jest.spyOn(Share, "share").mockResolvedValue({
      action: Share.sharedAction,
      activityType: undefined,
    });
    await open();

    await fireEvent.press(screen.getByRole("button", { name: "Copiar texto" }));

    expect(await screen.findByText("Texto copiado.")).toBeOnTheScreen();
  });

  it("cancels without forwarding anything", async () => {
    await open();

    await fireEvent.press(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByTestId("message-dialog")).not.toBeOnTheScreen();
    expect(openURL).not.toHaveBeenCalled();
    expect(screen.getByTestId("revenue-blocks")).toHaveTextContent(
      /R\$ 0,00 de/,
    );
  });
});
