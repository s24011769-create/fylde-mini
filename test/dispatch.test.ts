import { describe, expect, it } from "vitest";
import { nextDispatchDate } from "../src/lib/dispatch";

const XMAS = [
  "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28",
  "2026-12-31", "2027-01-01", "2027-01-02",
];

describe("nextDispatchDate (Part 2)", () => {
  it("same day when approved on a weekday morning (winter, GMT)", () => {
    expect(nextDispatchDate(new Date("2027-01-11T09:00:00Z"))).toBe("2027-01-11");
  });
  it("next day when approved in the afternoon", () => {
    expect(nextDispatchDate(new Date("2027-01-11T12:30:00Z"))).toBe("2027-01-12");
  });
  it("Friday afternoon goes out on Monday", () => {
    expect(nextDispatchDate(new Date("2027-01-15T13:00:00Z"))).toBe("2027-01-18");
  });
  it("weekend approvals go out on Monday", () => {
    expect(nextDispatchDate(new Date("2027-01-16T09:00:00Z"))).toBe("2027-01-18");
  });
  it("skips closure dates", () => {
    expect(nextDispatchDate(new Date("2026-12-22T13:00:00Z"), XMAS)).toBe("2026-12-29");
  });
  it("exactly 12:00 UK time rolls over to the next dispatch day", () => {
    // 2027-01-11 is a Monday; 12:00 GMT is midday, so the order misses the day.
    expect(nextDispatchDate(new Date("2027-01-11T12:00:00Z"))).toBe("2027-01-12");
  });
  it("11:59:59 UK time still goes out the same day", () => {
    expect(nextDispatchDate(new Date("2027-01-11T11:59:59Z"))).toBe("2027-01-11");
  });
  it("summer (BST): a 12:30 UTC approval is still morning in London", () => {
    // 2027-06-07 is a Monday. In summer the UK is UTC+1, so 12:30 UTC is
    // 13:30 BST — after midday, it rolls to Tuesday.
    expect(nextDispatchDate(new Date("2027-06-07T12:30:00Z"))).toBe("2027-06-08");
  });
  it("summer (BST): 10:30 UTC is 11:30 BST, so same day", () => {
    expect(nextDispatchDate(new Date("2027-06-07T10:30:00Z"))).toBe("2027-06-07");
  });
  it("closure on a Monday pushes the whole week: weekend + closed Monday", () => {
    // Sat 2027-01-16 + closed Mon 2027-01-18 → Tuesday.
    expect(
      nextDispatchDate(new Date("2027-01-16T09:00:00Z"), ["2027-01-18"]),
    ).toBe("2027-01-19");
  });
  // Add your own tests below (summer time, exactly 12:00, ...).
});
