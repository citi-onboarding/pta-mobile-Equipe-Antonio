import {
  findLiteralColors,
  listFeatureFiles,
  readFeatureFile,
} from "@test/literal-colors";

const FEATURE = "churn-risk";

describe("churn-risk colors", () => {
  it("reads the feature's real source files", () => {
    const files = listFeatureFiles(FEATURE);

    expect(files).toEqual(
      expect.arrayContaining([
        "components/churn-risk-screen.tsx",
        "components/risk-band-badge.tsx",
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
