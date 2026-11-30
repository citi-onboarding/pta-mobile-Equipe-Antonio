import { findLiteralColors } from "@test/literal-colors";

const fs = jest.requireActual<{
  readdirSync(path: string, options: { recursive: true }): string[];
  readFileSync(path: string, encoding: "utf8"): string;
}>("node:fs");

const sourceRoot = `${process.cwd()}/src`;
const sourceExtensions = /\.tsx?$/;
const sharedRoots = ["shared", "providers", "styles"];
const removedColorNames = [
  ["brand", "dark"].join("-"),
  ["brand", "light"].join("-"),
  ["brand", "pressed"].join("-"),
  "brand",
  "background",
  ["ink", "inverse"].join("-"),
  "success",
  "warning",
  ["warning", "soft"].join("-"),
  ["warning", "strong"].join("-"),
  "danger",
  ["risk", "high"].join("-"),
  ["risk", "medium"].join("-"),
  ["risk", "high", "soft"].join("-"),
  ["risk", "high", "strong"].join("-"),
  ["risk", "medium", "soft"].join("-"),
  ["risk", "medium", "strong"].join("-"),
];
const colorUtility =
  "(?:text|bg|border(?:-[trblxyse])?|ring(?:-offset)?|outline|divide|fill|stroke|from|via|to|decoration|accent|caret|placeholder|shadow)";
const legacyUtilities = new RegExp(
  `(?<![\\w-])${colorUtility}-(?:${removedColorNames
    .map((name) => name.replaceAll("-", "\\-"))
    .join("|")})(?![\\w-])`,
  "g",
);
const darkColorUtilities = /(?<![\w-])(?:[\w-]+:)*dark:[\w-]+/g;

function listSourceFiles(directory: string): string[] {
  return fs
    .readdirSync(`${sourceRoot}/${directory}`, { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter(
      (file) =>
        sourceExtensions.test(file) &&
        !file.includes("__tests__") &&
        !(directory === "styles" && file === "tokens.json"),
    )
    .map((file) => `${directory}/${file}`)
    .sort();
}

function readSourceFile(file: string): string {
  return fs.readFileSync(`${sourceRoot}/${file}`, "utf8");
}

function listAllSourceFiles(): string[] {
  return fs
    .readdirSync(sourceRoot, { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter(
      (file) => sourceExtensions.test(file) && !file.includes("__tests__"),
    )
    .sort();
}

describe("v2 source guards", () => {
  it("rejects any dark variant, including non-color utilities", () => {
    const source = 'className="dark:flex"';

    expect(
      [...source.matchAll(darkColorUtilities)].map(([match]) => match),
    ).toContain("dark:flex");
  });

  it("rejects removed tokens in utility families beyond color basics", () => {
    const source = 'className="divide-risk-high-soft"';

    expect(
      [...source.matchAll(legacyUtilities)].map(([match]) => match),
    ).toContain("divide-risk-high-soft");
  });

  it("contains no removed color utility or dark color prefix", () => {
    const violations = listAllSourceFiles().flatMap((file) => {
      const source = fs.readFileSync(`${sourceRoot}/${file}`, "utf8");
      return [
        ...[...source.matchAll(legacyUtilities)].map(
          ([match]) => `${file}: ${match}`,
        ),
        ...[...source.matchAll(darkColorUtilities)].map(
          ([match]) => `${file}: ${match}`,
        ),
      ];
    });

    expect(violations).toEqual([]);
  });

  it.each(sharedRoots)("keeps literal colors out of src/%s", (directory) => {
    const found = listSourceFiles(directory).flatMap((file) =>
      findLiteralColors(readSourceFile(file)).map(
        (color) => `${file}: ${color}`,
      ),
    );

    expect(found).toEqual([]);
  });
});
