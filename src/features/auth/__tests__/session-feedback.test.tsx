import { AccessibilityInfo } from "react-native";

import { renderWithProviders, screen } from "@test/render";

import { SessionFeedback } from "../components/session-feedback";

const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");

function feedback(status: "restoring" | "offline" | "unavailable") {
  return <SessionFeedback status={status} onRetry={jest.fn()} />;
}

describe("SessionFeedback", () => {
  it.each([
    ["offline", "Sem conexão"],
    ["unavailable", "Não foi possível verificar a sessão"],
  ] as const)("says the %s title once", async (status, title) => {
    const view = await renderWithProviders(feedback(status));
    await view.rerender(feedback(status));

    expect(announce.mock.calls).toEqual([[title]]);
    expect(screen.getByText(title)).not.toHaveProp("accessibilityLiveRegion");
  });

  it("says the title again when a retry fails", async () => {
    const view = await renderWithProviders(feedback("offline"));

    await view.rerender(feedback("restoring"));
    await view.rerender(feedback("offline"));

    expect(announce.mock.calls).toEqual([["Sem conexão"], ["Sem conexão"]]);
  });
});
