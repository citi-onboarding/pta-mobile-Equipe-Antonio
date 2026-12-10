import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
} from "@test/render";

import { CopySummaryButton } from "../components/copy-summary-button";
import { copyText } from "../copy-text";

jest.mock("../copy-text", () => ({ copyText: jest.fn() }));
const mockCopy = jest.mocked(copyText);

describe("CopySummaryButton", () => {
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
});
