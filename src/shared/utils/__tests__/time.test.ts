import { formatCalendarDate, formatClockTime, formatDayMonth } from "../time";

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

describe("formatCalendarDate", () => {
  it("formats a calendar date as day, month and year", () => {
    expect(formatCalendarDate("2026-11-23")).toBe("23/11/2026");
  });

  it("keeps two digits in early days and months", () => {
    expect(formatCalendarDate("2026-03-05")).toBe("05/03/2026");
  });

  it("formats a leap day", () => {
    expect(formatCalendarDate("2028-02-29")).toBe("29/02/2028");
    expect(formatCalendarDate("2000-02-29")).toBe("29/02/2000");
  });

  it("does not move the date with the time zone", () => {
    const originalTimeZone = process.env.TZ;

    try {
      for (const timeZone of ["America/Los_Angeles", "Asia/Tokyo"]) {
        process.env.TZ = timeZone;
        expect(formatCalendarDate("2026-11-23")).toBe("23/11/2026");
      }
    } finally {
      process.env.TZ = originalTimeZone;
    }
  });

  it("refuses a date that does not exist", () => {
    expect(() => formatCalendarDate("2026-02-30")).toThrow(RangeError);
    expect(() => formatCalendarDate("2027-02-29")).toThrow(RangeError);
    expect(() => formatCalendarDate("2100-02-29")).toThrow(RangeError);
    expect(() => formatCalendarDate("2026-13-01")).toThrow(RangeError);
    expect(() => formatCalendarDate("2026-11-00")).toThrow(RangeError);
  });

  it("refuses a string that is not a YYYY-MM-DD date", () => {
    expect(() => formatCalendarDate("23/11/2026")).toThrow(RangeError);
    expect(() => formatCalendarDate("2026-11-23T10:00:00Z")).toThrow(
      RangeError,
    );
    expect(() => formatCalendarDate("")).toThrow(RangeError);
  });
});
