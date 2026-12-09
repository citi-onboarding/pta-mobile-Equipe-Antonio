import { describeUpdateTime } from "..";

describe("describeUpdateTime", () => {
  it("shows the time for a reading from today", () => {
    expect(
      describeUpdateTime(
        new Date(2026, 11, 8, 9, 10),
        new Date(2026, 11, 8, 10, 0),
      ),
    ).toBe("atualizado às 09:10");
  });

  it("shows the date and time for a reading from another day", () => {
    expect(
      describeUpdateTime(
        new Date(2026, 11, 7, 9, 10),
        new Date(2026, 11, 8, 10, 0),
      ),
    ).toBe("atualizado em 07/12 às 09:10");
  });
});
