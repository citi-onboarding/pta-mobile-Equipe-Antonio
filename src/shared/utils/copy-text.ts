import { Platform, Share } from "react-native";

/**
 * "copied": the text is on the clipboard. "offered": the system share sheet
 * opened; what the person did there is unknown, because Android reports
 * "shared" even when the sheet is closed with nothing chosen. "failed":
 * neither worked.
 */
export type CopyResult = "copied" | "offered" | "failed";

type ClipboardNavigator = {
  clipboard?: { writeText?: (text: string) => Promise<void> };
};

const clipboard = () =>
  (globalThis.navigator as ClipboardNavigator | undefined)?.clipboard;

/**
 * Whether the text can go straight to the clipboard (the web). On a phone the
 * share sheet stands in, because a native clipboard module would need a new
 * native build, so the action is named "Compartilhar" there.
 */
export function canCopyText(): boolean {
  return typeof clipboard()?.writeText === "function";
}

/** Copies the text, or on a phone offers it through the share sheet. */
export async function copyText(text: string): Promise<CopyResult> {
  const board = clipboard();
  if (typeof board?.writeText === "function") {
    try {
      // Called on the clipboard itself: a browser refuses a detached writeText.
      await board.writeText(text);
      return "copied";
    } catch {
      if (Platform.OS === "web") return "failed";
    }
  }
  try {
    await Share.share({ message: text });
    return "offered";
  } catch {
    return "failed";
  }
}
