import { formatClockTime, formatDayMonth } from "../time";

describe("formatClockTime", () => {
  it("formats the local time as hours and minutes", () => {
    expect(formatClockTime(new Date(2026, 10, 24, 14, 32))).toBe("14:32");
  });

  it("keeps two digits in early hours and minutes", () => {
    expect(formatClockTime(new Date(2026, 10, 24, 7, 5))).toBe("07:05");
  });
});

describe("formatDayMonth", () => {
  it("formats the local date as day and month", () => {
    expect(formatDayMonth(new Date(2026, 10, 23))).toBe("23/11");
  });

  it("keeps two digits in early days and months", () => {
    expect(formatDayMonth(new Date(2026, 2, 5))).toBe("05/03");
  });
});
