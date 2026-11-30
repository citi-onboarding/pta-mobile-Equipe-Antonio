import { colors } from "@/styles/tokens";

import config from "../../app.json";

type SplashOptions = {
  image: string;
  imageWidth?: number;
  backgroundColor: string;
  dark?: { image: string; backgroundColor: string };
};

const fs = jest.requireActual<{
  readFileSync(path: string): Uint8Array;
  existsSync(path: string): boolean;
}>("node:fs");
const { icon, android, web, plugins } = config.expo;
const splash = plugins.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === "expo-splash-screen",
)?.[1] as SplashOptions | undefined;

describe("DistriLux launch assets", () => {
  it("uses the fixed brand color behind the adaptive icon", () => {
    expect(android.adaptiveIcon.backgroundColor).toBe(colors.brand.marcaAzul);
  });

  it("configures both splash colors and a readable logo width", () => {
    expect(splash?.backgroundColor).toBe(colors.light.surface);
    expect(splash?.dark?.backgroundColor).toBe(colors.brand.palco);
    expect(splash?.imageWidth).toBeGreaterThanOrEqual(120);
  });

  it("references an existing PNG in assets for every branding image", () => {
    for (const path of [
      icon,
      android.adaptiveIcon.foregroundImage,
      web.favicon,
      splash?.image,
      splash?.dark?.image,
    ]) {
      expect(path).toEqual(expect.stringMatching(/^\.\/assets\/.+\.png$/));
      expect(fs.existsSync(`${process.cwd()}/${path}`)).toBe(true);
    }
  });

  it("encodes the app icon as opaque RGB", () => {
    const png = fs.readFileSync(`${process.cwd()}/${icon}`);
    expect(Array.from(png.subarray(0, 8))).toEqual([
      137, 80, 78, 71, 13, 10, 26, 10,
    ]);
    expect(png[25]).toBe(2);
  });
});
