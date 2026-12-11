import { Platform, Share } from "react-native";

import { canCopyText, copyText } from "../copy-text";

type ClipboardNavigator = { clipboard?: unknown };
const browser = globalThis.navigator as ClipboardNavigator;
const realOS = Platform.OS;

function giveClipboard(writeText: jest.Mock) {
  Object.defineProperty(browser, "clipboard", {
    value: { writeText },
    configurable: true,
  });
}

function onPlatform(os: typeof Platform.OS) {
  Object.defineProperty(Platform, "OS", { value: os, configurable: true });
}

describe("copyText", () => {
  afterEach(() => {
    delete browser.clipboard;
    onPlatform(realOS);
    jest.restoreAllMocks();
  });

  it("puts the text on the clipboard where there is one", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    giveClipboard(writeText);
    const share = jest.spyOn(Share, "share");

    expect(canCopyText()).toBe(true);
    expect(await copyText("resumo")).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("resumo");
    expect(share).not.toHaveBeenCalled();
  });

  it("calls the browser clipboard as a method, as a real browser requires", async () => {
    // A real Clipboard refuses writeText called without it ("Illegal invocation").
    const written: string[] = [];
    const realClipboard = {
      async writeText(this: unknown, text: string) {
        if (this !== realClipboard) throw new TypeError("Illegal invocation");
        written.push(text);
      },
    };
    Object.defineProperty(browser, "clipboard", {
      value: realClipboard,
      configurable: true,
    });
    onPlatform("web");

    expect(await copyText("resumo")).toBe("copied");
    expect(written).toEqual(["resumo"]);
  });

  it("only offers the share sheet on a phone, without claiming it was copied or sent", async () => {
    onPlatform("android");
    // Android reports "shared" even when the sheet is closed with nothing chosen.
    const share = jest.spyOn(Share, "share").mockResolvedValue({
      action: Share.sharedAction,
      activityType: undefined,
    });

    expect(canCopyText()).toBe(false);
    expect(await copyText("resumo")).toBe("offered");
    expect(share).toHaveBeenCalledWith({ message: "resumo" });
  });

  it("fails on the web when the clipboard refuses", async () => {
    onPlatform("web");
    giveClipboard(jest.fn().mockRejectedValue(new Error("denied")));
    const share = jest.spyOn(Share, "share");

    expect(await copyText("resumo")).toBe("failed");
    expect(share).not.toHaveBeenCalled();
  });

  it("fails when the share sheet cannot open", async () => {
    onPlatform("android");
    jest.spyOn(Share, "share").mockRejectedValue(new Error("no activity"));

    expect(await copyText("resumo")).toBe("failed");
  });
});
