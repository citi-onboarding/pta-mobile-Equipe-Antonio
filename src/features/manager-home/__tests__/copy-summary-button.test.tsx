import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
} from "@test/render";

import { canCopyText, copyText } from "@/shared/utils";

import { CopySummaryButton } from "../components/copy-summary-button";

jest.mock("@/shared/utils", () => ({
  ...jest.requireActual("@/shared/utils"),
  canCopyText: jest.fn(() => true),
  copyText: jest.fn(),
}));
const mockCopy = jest.mocked(copyText);

describe("CopySummaryButton", () => {
  afterEach(() => {
    jest.mocked(canCopyText).mockReturnValue(true);
  });

  it("copies the text and confirms politely, then the notice fades", async () => {
    mockCopy.mockResolvedValue("copied");
    await renderWithProviders(<CopySummaryButton text="resumo" resetKey="a" />);
    const button = await screen.findByRole("button", { name: "Copiar resumo" });
    await act(async () => {
      fireEvent.press(button);
    });
    expect(mockCopy).toHaveBeenCalledWith("resumo");
    const notice = screen.getByText("Resumo copiado.");
    expect(notice.props.accessibilityLiveRegion).toBe("polite");
    await waitFor(
      () => expect(screen.queryByText("Resumo copiado.")).toBeNull(),
      { timeout: 6000 },
    );
  }, 15000);

  it("drops the notice when the week changes", async () => {
    mockCopy.mockResolvedValue("copied");
    const view = await renderWithProviders(
      <CopySummaryButton text="a" resetKey="a" />,
    );
    const button = await screen.findByTestId("copy-summary");
    await act(async () => {
      fireEvent.press(button);
    });
    expect(screen.getByText("Resumo copiado.")).toBeOnTheScreen();
    await act(async () => {
      view.rerender(<CopySummaryButton text="b" resetKey="b" />);
    });
    expect(screen.queryByText("Resumo copiado.")).toBeNull();
  });

  it("only offers the share sheet on a phone, without claiming the summary was sent", async () => {
    jest.mocked(canCopyText).mockReturnValue(false);
    mockCopy.mockResolvedValue("offered");
    await renderWithProviders(<CopySummaryButton text="resumo" resetKey="a" />);

    await act(async () => {
      fireEvent.press(
        screen.getByRole("button", { name: "Compartilhar resumo" }),
      );
    });

    expect(
      screen.getByText("Escolha onde colar ou enviar o resumo."),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/copiado|compartilhado/i)).toBeNull();
  });
});
