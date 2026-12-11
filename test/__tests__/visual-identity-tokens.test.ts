import { findLiteralColors } from "@test/literal-colors";
import type { Config } from "tailwindcss";

import tokens from "@/styles/tokens.json";

const themeRoles = [
  "surface",
  "surfaceAlt",
  "surfaceRaised",
  "ink",
  "inkMuted",
  "line",
  "lineForte",
  "azul",
  "azulHover",
  "onAzul",
  "energia",
  "prata",
  "prataForte",
  "ok",
  "okBg",
  "warn",
  "warnBg",
  "bad",
  "badBg",
] as const;
const brandRoles = ["marcaAzul", "palco", "citi"] as const;
const hexColor = /^#[0-9A-F]{6}$/;
const fs = jest.requireActual<{
  readFileSync(path: string, encoding: "utf8"): string;
}>("node:fs");

function kebabCase(role: string): string {
  return role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

describe("DistriLux v2 palette", () => {
  it("exposes matching light and dark palettes and fixed brand colors", () => {
    const expectedPalette = Object.fromEntries(
      themeRoles.map((role) => [role, expect.stringMatching(hexColor)]),
    );
    const expectedBrand = Object.fromEntries(
      brandRoles.map((role) => [role, expect.stringMatching(hexColor)]),
    );

    expect(tokens.colors).toHaveProperty("light", expectedPalette);
    expect(tokens.colors).toHaveProperty("dark", expectedPalette);
    expect(tokens.colors.brand).toMatchObject(expectedBrand);
  });

  it("retires every v1 color and exposes only the v2 groups", () => {
    expect(Object.keys(tokens.colors).sort()).toEqual([
      "brand",
      "dark",
      "light",
    ]);
    expect(Object.keys(tokens.colors.light).sort()).toEqual(
      [...themeRoles].sort(),
    );
    expect(Object.keys(tokens.colors.dark).sort()).toEqual(
      [...themeRoles].sort(),
    );
    expect(Object.keys(tokens.colors.brand).sort()).toEqual(
      [...brandRoles].sort(),
    );
    expect(tokens.radius).toEqual({
      sm: "6px",
      md: "10px",
      lg: "16px",
      full: "9999px",
    });
  });

  it("maps theme roles to CSS variables and reads fixed colors from tokens", () => {
    const configPath = `${process.cwd()}/tailwind.config.js`;
    const config = jest.requireActual<Config>(configPath);
    const brand: Record<string, string> = tokens.colors.brand;
    const themeUtilities = Object.fromEntries(
      themeRoles.map((role) => {
        const name = kebabCase(role);
        return [name, `var(--${name})`];
      }),
    );

    expect(config.theme?.extend?.colors).toMatchObject(themeUtilities);
    for (const role of brandRoles) {
      expect(brand[role]).toMatch(hexColor);
      expect(config.theme?.extend?.colors).toHaveProperty(
        kebabCase(role),
        brand[role],
      );
    }
    expect(findLiteralColors(fs.readFileSync(configPath, "utf8"))).toEqual([]);
  });

  it("lets the app set the color scheme in a browser", () => {
    const config = jest.requireActual<Config>(
      `${process.cwd()}/tailwind.config.js`,
    );

    expect(config.darkMode).toBe("class");
  });
});
