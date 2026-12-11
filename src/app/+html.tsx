import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

import tokens from "@/styles/tokens.json";

// Web-only document shell. It gives the home-screen shortcut on iOS and
// Android the DistriLux app icon (drawn from
// `.agents/skills/citi-distrilux-design/assets/distrilux-app-icon.svg`) and
// name; without these tags iOS falls back to a letter tile.
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <meta name="theme-color" content={tokens.colors.brand.marcaAzul} />
        <meta name="application-name" content="DistriLux" />
        <meta name="apple-mobile-web-app-title" content="DistriLux" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link
          rel="icon"
          type="image/png"
          sizes="192x192"
          href="/icon-192.png"
        />
        <link rel="manifest" href="/manifest.webmanifest" />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
