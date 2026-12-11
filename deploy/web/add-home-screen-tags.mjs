// Adds the home-screen icon, web manifest and app name to every exported page.
// Without them iOS draws a letter tile for the shortcut. Run after
// `expo export --platform web`; a custom `src/app/+html.tsx` drops the app's
// script tags under Expo SDK 58, so the tags are added here instead.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outputDir = process.argv[2] ?? "dist";
const marker = 'rel="apple-touch-icon"';
const tags = [
  '<meta name="theme-color" content="#0A4FD6"/>',
  '<meta name="application-name" content="DistriLux"/>',
  '<meta name="apple-mobile-web-app-title" content="DistriLux"/>',
  '<meta name="apple-mobile-web-app-capable" content="yes"/>',
  '<meta name="mobile-web-app-capable" content="yes"/>',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png"/>',
  '<link rel="manifest" href="/manifest.webmanifest"/>',
].join("");

const entries = await readdir(outputDir, { recursive: true });
const pages = entries.filter((entry) => entry.endsWith(".html"));
if (!pages.includes("index.html")) {
  throw new Error(`${outputDir}/index.html not found: run expo export first.`);
}

let changed = 0;
for (const page of pages) {
  const file = join(outputDir, page);
  const html = await readFile(file, "utf8");
  if (html.includes(marker)) continue;
  if (!html.includes("</head>")) throw new Error(`${file} has no </head>.`);
  await writeFile(file, html.replace("</head>", `${tags}</head>`));
  changed += 1;
}
console.log(`Home-screen tags added to ${changed} of ${pages.length} pages.`);
