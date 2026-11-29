const tokens = require("./src/styles/tokens.json");

const { light, dark, brand, ...legacyColors } = tokens.colors;
const { marcaAzul, palco, citi, ...legacyBrand } = brand;
const kebabCase = (key) =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const themeColors = Object.fromEntries(
  Object.keys(light).map((key) => {
    const name = kebabCase(key);
    return [name, `var(--${name})`];
  }),
);
const brandColors = Object.fromEntries(
  Object.entries({ marcaAzul, palco, citi }).map(([key, value]) => [
    kebabCase(key),
    value,
  ]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ...legacyColors,
        brand: legacyBrand,
        "ink-inverse": legacyColors.ink.inverse,
        ...themeColors,
        ...brandColors,
      },
      fontFamily: tokens.fontFamily,
      borderRadius: tokens.radius,
    },
  },
  plugins: [
    // Keep the overlapping v1 utilities usable until the app mounts its theme.
    ({ addBase }) =>
      addBase({
        ":root": {
          "--surface": legacyColors.surface,
          "--ink": legacyColors.ink.DEFAULT,
          "--ink-muted": legacyColors.ink.muted,
          "--line": legacyColors.line,
        },
      }),
  ],
};
