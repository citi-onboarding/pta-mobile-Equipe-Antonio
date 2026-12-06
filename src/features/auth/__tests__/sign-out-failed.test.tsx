import { AccessibilityInfo } from "react-native";

import { act, fireEvent, renderWithProviders, screen } from "@test/render";

import { SignOutFailed } from "../components/sign-out-failed";

const TITLE = "Não foi possível apagar o acesso salvo neste aparelho";
const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");

beforeEach(() => announce.mockClear());

/** A sign-out that only settles when the test says so. */
async function renderFailure() {
  let settle!: () => void;
  const onSignOut = jest.fn(
    (_revoke: () => Promise<void>) =>
      new Promise<void>((resolve) => {
        settle = resolve;
      }),
  );
  const view = await renderWithProviders(
    <SignOutFailed onSignOut={onSignOut} />,
  );
  const retry = () =>
    fireEvent.press(screen.getByRole("button", { name: "Tentar novamente" }));

  return { view, onSignOut, retry, finish: () => act(async () => settle()) };
}

describe("SignOutFailed", () => {
  it("says the saved access could not be erased and offers to retry", async () => {
    await renderFailure();

    expect(screen.getByRole("alert")).toHaveTextContent(TITLE);
    expect(screen.getByText(TITLE)).not.toHaveProp("accessibilityLiveRegion");
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeEnabled();
    expect(screen.queryByText("Saindo…")).toBeNull();
  });

  it("signs out again when asked", async () => {
    const { onSignOut, retry } = await renderFailure();

    await retry();

    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(onSignOut).toHaveBeenCalledWith(expect.any(Function));
  });

  it("says it is signing out and ignores another tap meanwhile", async () => {
    const { onSignOut, retry } = await renderFailure();

    await retry();

    expect(screen.getByText("Saindo…")).toHaveProp(
      "accessibilityLiveRegion",
      "polite",
    );
    const button = screen.getByRole("button", { name: "Tentar novamente" });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    await retry();
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("speaks the title on appearance and again after a failed retry", async () => {
    const { view, onSignOut, retry, finish } = await renderFailure();
    await view.rerender(<SignOutFailed onSignOut={onSignOut} />);
    expect(announce.mock.calls).toEqual([[TITLE]]);

    await retry();
    expect(announce).toHaveBeenCalledTimes(1);
    await finish();

    expect(announce.mock.calls).toEqual([[TITLE], [TITLE]]);
  });
});
