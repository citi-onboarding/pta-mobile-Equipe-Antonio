import { Linking, Platform, Share } from "react-native";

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
      managerName="Olga Barreto"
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
  const realOS = Platform.OS;
  afterEach(() => {
    jest.restoreAllMocks();
    delete (globalThis.navigator as { clipboard?: unknown }).clipboard;
    Object.defineProperty(Platform, "OS", {
      value: realOS,
      configurable: true,
    });
  });

  it("opens with the title, the editable text and the note", async () => {
    await open();

    expect(screen.getByText("Mensagem para Caetano")).toBeOnTheScreen();
    expect(
      screen.getByText("Revise o texto antes de enviar"),
    ).toBeOnTheScreen();
    // Nothing is recorded: the forwarded mark lives only while the list is open.
    expect(
      screen.getByText(
        "O app não envia nem guarda nada. Você revisa e envia pelo seu WhatsApp; a marca de encaminhado vale só enquanto esta lista estiver aberta.",
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/registra/)).not.toBeOnTheScreen();
    const field = screen.getByLabelText("Mensagem para Caetano");
    expect(field.props.value).toMatch(/^Caetano, estes clientes/);
    expect(field.props.value).toMatch(/Olga$/);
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

  it("copies the text and says so where there is a clipboard", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    await open();

    await fireEvent.press(screen.getByRole("button", { name: "Copiar texto" }));

    expect(writeText).toHaveBeenCalledWith(
      expect.stringMatching(/^Caetano, estes clientes/),
    );
    expect(await screen.findByText("Texto copiado.")).toBeOnTheScreen();
  });

  it("offers the share sheet on a phone without saying the text was copied or sent", async () => {
    Object.defineProperty(Platform, "OS", {
      value: "android",
      configurable: true,
    });
    // Android answers "shared" even when the sheet is closed with nothing chosen.
    const share = jest.spyOn(Share, "share").mockResolvedValue({
      action: Share.sharedAction,
      activityType: undefined,
    });
    await open();

    expect(
      screen.queryByRole("button", { name: "Copiar texto" }),
    ).not.toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Compartilhar texto" }),
    );

    expect(share).toHaveBeenCalled();
    expect(
      await screen.findByText("Escolha onde colar ou enviar."),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/copiado|compartilhado/i)).not.toBeOnTheScreen();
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
