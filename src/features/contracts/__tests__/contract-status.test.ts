import {
  contracts,
  countBySituation,
  situationOf,
  sortByNotice,
} from "../contract-status";

const today = "2026-12-07";

describe("situationOf", () => {
  it("is expired when the end date is before today", () => {
    expect(
      situationOf({ ends: "2026-12-06", notice: "2026-12-20" }, today),
    ).toBe("expired");
  });

  it("is notice overdue when only the notice deadline passed", () => {
    expect(
      situationOf({ ends: "2026-12-07", notice: "2026-12-06" }, today),
    ).toBe("noticeOverdue");
  });

  it("is notice soon when the deadline is within 30 days, today included", () => {
    expect(
      situationOf({ ends: "2027-03-01", notice: "2026-12-07" }, today),
    ).toBe("noticeSoon");
    expect(
      situationOf({ ends: "2027-03-01", notice: "2027-01-06" }, today),
    ).toBe("noticeSoon");
  });

  it("is on track beyond 30 days", () => {
    expect(
      situationOf({ ends: "2027-06-01", notice: "2027-01-07" }, today),
    ).toBe("onTrack");
  });
});

describe("sample contracts", () => {
  it("count 1 overdue, 2 soon, 3 on track and 1 expired", () => {
    expect(countBySituation(contracts)).toEqual({
      noticeOverdue: 1,
      noticeSoon: 2,
      onTrack: 3,
      expired: 1,
    });
  });

  it("sort by ascending notice deadline", () => {
    const notices = sortByNotice(contracts).map((c) => c.notice);
    expect(notices).toEqual([...notices].sort());
  });
});
