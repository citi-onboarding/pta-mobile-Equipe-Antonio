import { describeFetchedTime } from "../update-time";

describe("offline fetch time", () => {
  it.each([
    [new Date(2026, 2, 5, 7, 5), "números de 05/03 às 07h05"],
    [new Date(2026, 10, 30), "números de 30/11 às 00h00"],
  ])(
    "includes the local date and padded hours and minutes (T22)",
    (date, expected) => {
      expect(describeFetchedTime(date)).toBe(expected);
    },
  );
});
