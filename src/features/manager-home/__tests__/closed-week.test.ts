import { lastClosedWeek } from "../closed-week";

describe("lastClosedWeek", () => {
  it.each([
    ["on a weekday", "2026-11-26T10:00:00-03:00", "2026-11-16", "2026-11-22"],
    [
      "until Sunday ends in Recife",
      "2026-11-29T23:59:59-03:00",
      "2026-11-16",
      "2026-11-22",
    ],
    [
      "from Monday midnight in Recife",
      "2026-11-30T00:00:00-03:00",
      "2026-11-23",
      "2026-11-29",
    ],
    [
      "with the phone ahead of Recife (Lisbon, Monday 02:30)",
      "2026-11-30T02:30:00+00:00",
      "2026-11-16",
      "2026-11-22",
    ],
    [
      "with the phone behind Recife (Manaus, Sunday 23:30)",
      "2026-11-29T23:30:00-04:00",
      "2026-11-23",
      "2026-11-29",
    ],
    [
      "across the year end",
      "2027-01-04T08:00:00-03:00",
      "2026-12-28",
      "2027-01-03",
    ],
  ])(
    "returns the last closed Monday-to-Sunday week %s",
    (_case, now, start, end) => {
      expect(lastClosedWeek(new Date(now))).toEqual({ start, end });
    },
  );
});
