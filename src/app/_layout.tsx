import { Stack } from "expo-router";

import { AppProviders } from "@/providers";

import "@/styles/global.css";

// The routing layer declares navigation and nothing else (rule R1).
// Providers, fonts and the splash screen live in @/providers/app-providers.
// A stack keeps a real back history: the Android back button and the
// browser's back return to the previous screen. Each screen draws its own
// title and safe-area insets, so the stack shows no header.
export default function RootLayout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }} />
    </AppProviders>
  );
}
