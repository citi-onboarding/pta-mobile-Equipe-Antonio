/**
 * Helpers for the rule R6 check: color, font and radius come from
 * `src/styles/tokens.json`, never from a value written in the component.
 *
 * The linter does not catch literal colors, so a test scans the source text.
 */

const HEX_COLOR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;

const COLOR_FUNCTION = /\b(?:rgba?|hsla?)\(/g;

/**
 * Tailwind classes that take a color. The tokens live in `theme.extend`, so
 * the default palette is still available: `text-red-500` and `bg-white` would
 * compile without a single `#`.
 */
const COLOR_UTILITY =
  "(?:text|bg|border(?:-[trblxyse])?|ring(?:-offset)?|outline|divide|fill|stroke|from|via|to|decoration|accent|caret|placeholder|shadow)";

const DEFAULT_PALETTE =
  "(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)";

const PALETTE_CLASS = new RegExp(
  `(?<![\\w-])${COLOR_UTILITY}-(?:${DEFAULT_PALETTE}-(?:50|[1-9]00|950)|white|black)(?![\\w-])`,
  "g",
);

/** A style key ending in "color" set to a string, e.g. `color: "white"`. */
const STYLE_COLOR = /\b\w*[cC]olor\s*:\s*(["'`])[^"'`]*\1/g;

const PATTERNS = [HEX_COLOR, COLOR_FUNCTION, PALETTE_CLASS, STYLE_COLOR];

/**
 * Finds colors written directly in source code, in the order they appear.
 */
export function findLiteralColors(source: string): string[] {
  return PATTERNS.flatMap((pattern) => [...source.matchAll(pattern)])
    .sort((first, second) => first.index - second.index)
    .map((match) => match[0]);
}

/**
 * Only what this file uses from Node. The project's TypeScript does not load
 * Node's types, and an app that runs on a phone should not see them.
 */
type NodeFs = {
  readdirSync(path: string, options: { recursive: true }): string[];
  readFileSync(path: string, encoding: "utf8"): string;
};

const fs = jest.requireActual<NodeFs>("node:fs");

/** Jest runs from the project root, where `package.json` lives. */
const featureDir = (feature: string) =>
  `${process.cwd()}/src/features/${feature}`;

const SOURCE_FILE = /\.tsx?$/;

/**
 * Lists a feature's source files, relative to its folder, skipping tests.
 * Paths use `/` on every system, so the same expectations hold on Windows.
 */
export function listFeatureFiles(feature: string): string[] {
  return fs
    .readdirSync(featureDir(feature), { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => SOURCE_FILE.test(file) && !file.includes("__tests__"))
    .sort();
}

/**
 * Reads one source file of a feature.
 */
export function readFeatureFile(feature: string, file: string): string {
  return fs.readFileSync(`${featureDir(feature)}/${file}`, "utf8");
}
