import { findLiteralColors } from "@test/literal-colors";

describe("findLiteralColors", () => {
  it.each([
    ["a hex color", 'const color = "#FFFFFF";', "#FFFFFF"],
    ["a short hex color", 'const color = "#fff";', "#fff"],
    [
      "a hex color in an arbitrary class",
      'className="bg-[#4684C0]"',
      "#4684C0",
    ],
    ["an rgb color", 'const color = "rgb(0, 0, 0)";', "rgb("],
    ["an rgba color", 'const color = "rgba(0, 0, 0, 0.5)";', "rgba("],
    ["an hsl color", 'const color = "hsl(210, 50%, 50%)";', "hsl("],
    ["a default palette class", 'className="text-red-500"', "text-red-500"],
    [
      "a default palette class with opacity",
      'className="bg-sky-100/50"',
      "bg-sky-100",
    ],
    ["white from the default palette", 'className="bg-white"', "bg-white"],
    [
      "black from the default palette",
      'className="border-black"',
      "border-black",
    ],
    [
      "a named color in a style prop",
      'style={{ color: "white" }}',
      'color: "white"',
    ],
    [
      "a named background in a style prop",
      "style={{ backgroundColor: 'tomato' }}",
      "backgroundColor: 'tomato'",
    ],
  ])("finds %s", (_kind, source, expected) => {
    expect(findLiteralColors(source)).toEqual([expected]);
  });

  it("finds every color in the same source", () => {
    const source =
      'className="text-red-500 bg-[#fff]" style={{ color: "white" }}';

    expect(findLiteralColors(source)).toHaveLength(3);
  });

  it.each([
    [
      "token color classes",
      'className="bg-surface text-ink-muted border-line"',
    ],
    ["token shades", 'className="bg-brand-dark text-ink-inverse"'],
    [
      "classes that are not colors",
      'className="text-sm text-center border rounded-lg"',
    ],
    ["a token read in a style prop", "style={{ color: colors.ink }}"],
    ["plain text with a number sign", 'const label = "pedido nº 12";'],
  ])("accepts %s", (_kind, source) => {
    expect(findLiteralColors(source)).toEqual([]);
  });
});
