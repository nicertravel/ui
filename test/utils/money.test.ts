import { describe, expect, it } from "vitest";

import { formatCurrency, formatMinor } from "../../src/utils/money";

describe(formatMinor, () => {
  it.each(["USD", "EUR", "GBP"])(
    "prints %s exactly as formatCurrency does",
    (currency) => {
      for (const amount of [0, 5, 12_345, 1_999_999]) {
        expect(formatMinor(amount, currency)).toBe(
          formatCurrency(amount, currency)
        );
        expect(formatMinor(amount, currency, true)).toBe(
          formatCurrency(amount, currency, true)
        );
      }
    }
  );

  it("does not divide zero-decimal currencies by 100", () => {
    expect(formatMinor(12_000, "JPY")).toBe("¥12,000");
    expect(formatMinor(45_000, "KRW")).toBe("₩45,000");
  });

  it("falls back to USD when the currency is missing, like formatCurrency", () => {
    expect(formatMinor(1234, "")).toBe(formatCurrency(1234, ""));
    expect(formatMinor(1234, "")).toBe("$12.34");
  });
});
