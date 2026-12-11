import { describe, expect, it } from "vitest";

import { formatDateRange, formatTime } from "../../src/utils/dates";

describe("airport-local date and time labels", () => {
  it.each([
    ["2026-10-28T22:42:00", "Oct 28, 2026", "10:42 PM"],
    ["2026-10-28T22:42:00-05:00", "Oct 28, 2026", "10:42 PM"],
    ["2026-10-29T00:07:00+14:00", "Oct 29, 2026", "12:07 AM"],
  ])("preserves the local day and clock of %s", (value, date, time) => {
    expect(formatDateRange(value)).toBe(date);
    expect(formatTime(value)).toBe(time);
  });

  it("keeps an overnight range on its two airport-local dates", () => {
    expect(
      formatDateRange("2026-10-28T23:55:00-05:00", "2026-10-29T01:07:00-05:00")
    ).toBe("Oct 28 – Oct 29, 2026");
  });
});
