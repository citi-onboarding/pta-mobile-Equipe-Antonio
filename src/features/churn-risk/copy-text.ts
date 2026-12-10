import { Share } from "react-native";

/**
 * Puts the text where the manager can paste it. `expo-clipboard` is not a
 * dependency here, so the browser clipboard is used when it exists and, on a
 * device, the system share sheet (which offers "Copy"). Returns whether the
 * text was handed over.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const result = await Share.share({ message: text });
    return result.action !== Share.dismissedAction;
  } catch {
    return false;
  }
}
