const tokens = require("./src/styles/tokens.json");

const { light, brand } = tokens.colors;
const kebabCase = (key) =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const themeColors = Object.fromEntries(
  Object.keys(light).map((key) => {
    const name = kebabCase(key);
    return [name, `var(--${name})`];
  }),
);
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // With the default "media" mode NativeWind throws on web while the styles load.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ...themeColors,
        ...Object.fromEntries(
          Object.entries(brand).map(([key, value]) => [kebabCase(key), value]),
        ),
      },
      fontFamily: tokens.fontFamily,
      borderRadius: tokens.radius,
    },
  },
  plugins: [],
};
