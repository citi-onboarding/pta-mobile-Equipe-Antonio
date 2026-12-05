import { Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fireEvent, renderWithProviders, screen } from "@test/render";

import { SignOutBar } from "../components/sign-out-bar";

function InsetsProbe() {
  const { top, bottom } = useSafeAreaInsets();
  return <Text>{`top ${top}, bottom ${bottom}`}</Text>;
}

async function renderBar(
  onSignOut = jest.fn(async (_revoke: () => Promise<void>) => {}),
) {
  await renderWithProviders(
    <SignOutBar onSignOut={onSignOut}>
      <InsetsProbe />
    </SignOutBar>,
  );
  return { onSignOut };
}

describe("SignOutBar", () => {
  it("takes the bottom inset so the screens above do not pad it twice", async () => {
    await renderBar();

    expect(screen.getByText("top 47, bottom 0")).toBeOnTheScreen();
    expect(screen.getByTestId("sign-out-bar")).toHaveStyle({
      paddingTop: 8,
      paddingBottom: 42,
      paddingLeft: 16,
      paddingRight: 16,
    });
  });

  it("offers one action named Sair that signs out", async () => {
    const { onSignOut } = await renderBar();

    await fireEvent.press(screen.getByRole("button", { name: "Sair" }));

    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(onSignOut).toHaveBeenCalledWith(expect.any(Function));
  });

  it("says it is signing out and blocks the action meanwhile", async () => {
    const { onSignOut } = await renderBar(
      jest.fn((_revoke: () => Promise<void>) => new Promise<void>(() => {})),
    );
    expect(screen.queryByText("Saindo…")).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Sair" }));

    expect(screen.getByText("Saindo…")).toHaveProp(
      "accessibilityLiveRegion",
      "polite",
    );
    const button = screen.getByRole("button", { name: "Sair" });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    await fireEvent.press(button);
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});
