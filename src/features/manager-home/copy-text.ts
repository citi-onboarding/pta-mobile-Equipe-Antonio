import { Platform, Share } from "react-native";

/** "copied" went to the clipboard; "shared" opened the system share sheet. */
export type CopyResult = "copied" | "shared" | "failed";

type ClipboardNavigator = {
  clipboard?: { writeText?: (text: string) => Promise<void> };
};

/**
 * Copies text. The clipboard API is used where it exists (web); on the phone
 * the system share sheet stands in, because a native clipboard module would
 * need a new native build.
 */
export async function copyText(text: string): Promise<CopyResult> {
  const clipboard = (globalThis.navigator as ClipboardNavigator | undefined)
    ?.clipboard;
  if (clipboard?.writeText) {
    try {
      await clipboard.writeText(text);
      return "copied";
    } catch {
      if (Platform.OS === "web") return "failed";
    }
  }
  try {
    const result = await Share.share({ message: text });
    return result.action === Share.sharedAction ? "shared" : "failed";
  } catch {
    return "failed";
  }
}
