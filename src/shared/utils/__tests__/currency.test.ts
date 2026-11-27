import { formatCurrency } from "../currency";

describe("formatCurrency", () => {
  it("formats thousands and cents", () => {
    expect(formatCurrency(123456)).toBe("R$ 1.234,56");
  });

  it("formats millions", () => {
    expect(formatCurrency(123456789)).toBe("R$ 1.234.567,89");
  });

  it("formats zero and amounts below one real", () => {
    expect(formatCurrency(0)).toBe("R$ 0,00");
    expect(formatCurrency(5)).toBe("R$ 0,05");
    expect(formatCurrency(50)).toBe("R$ 0,50");
  });

  it("formats negative amounts", () => {
    expect(formatCurrency(-123456)).toBe("-R$ 1.234,56");
  });

  it("refuses an amount that is not whole cents", () => {
    expect(() => formatCurrency(10.5)).toThrow();
    expect(() => formatCurrency(Number.NaN)).toThrow();
    expect(() => formatCurrency(Number.POSITIVE_INFINITY)).toThrow();
  });
});
