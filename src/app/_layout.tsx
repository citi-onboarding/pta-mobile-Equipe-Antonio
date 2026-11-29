import { Slot } from "expo-router";

import { AppProviders } from "@/providers";

import "@/styles/global.css";

// The routing layer declares navigation and nothing else (rule R1).
// Providers, fonts and the splash screen live in @/providers/app-providers.
// expo-router's Slot already keeps a back history (it uses a stack router):
// the Android back button and the browser's back return to the previous
// screen. Each screen draws its own title and safe-area insets.
export default function RootLayout() {
  return (
    <AppProviders>
      <Slot />
    </AppProviders>
  );
}
