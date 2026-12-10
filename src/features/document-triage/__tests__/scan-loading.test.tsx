import { renderWithProviders, screen } from "@test/render";

import { ScanLoading } from "../scan-loading";

const HIDDEN = { includeHiddenElements: true };

describe("scan loading", () => {
  it("draws the document, the sweep, the file name and the truck on the bar", async () => {
    await renderWithProviders(
      <ScanLoading fileName="pedido.pdf" progress={0.5} />,
    );

    for (const id of [
      "scan-document",
      "scan-sweep",
      "scan-bar",
      "scan-truck",
      "mini-truck",
    ])
      expect(screen.getByTestId(id, HIDDEN)).toBeOnTheScreen();
    expect(screen.getByText("pedido.pdf", HIDDEN)).toBeOnTheScreen();
  });

  it("announces the progress with the loading text", async () => {
    await renderWithProviders(
      <ScanLoading fileName="pedido.pdf" progress={0.5} />,
    );

    const bar = screen.getByRole("progressbar", {
      name: "Montando o resultado...",
    });
    expect(bar).toBeOnTheScreen();
    expect(bar.props.accessibilityValue.now).toBe(50);
  });
});
