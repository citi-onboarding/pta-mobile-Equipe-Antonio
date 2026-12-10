import {
  findLiteralColors,
  listFeatureFiles,
  readFeatureFile,
} from "@test/literal-colors";

const FEATURE = "notices";

describe("notices colors", () => {
  it("reads the feature's real source files", () => {
    const files = listFeatureFiles(FEATURE);

    expect(files).toEqual(
      expect.arrayContaining([
        "components/notices-screen.tsx",
        "components/notice-row.tsx",
        "components/notices-shortcut.tsx",
        "index.ts",
      ]),
    );
    expect(files.some((file) => file.includes("__tests__"))).toBe(false);
  });

  it("takes every color from the design tokens", () => {
    const found = listFeatureFiles(FEATURE).flatMap((file) =>
      findLiteralColors(readFeatureFile(FEATURE, file)).map(
        (color) => `${file}: ${color}`,
      ),
    );

    expect(found).toEqual([]);
  });
});
