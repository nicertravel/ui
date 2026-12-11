/**
 * A change or cancellation rule in the search detail's words: "Not
 * permitted", "Allowed, fee $50.00", "Allowed, fee $100.00–$150.00" when the
 * fee depends on the flight or the date. Search reads it off the offer's
 * rules, a booked flight off the policies it was quoted with.
 */
import { formatMinor } from "../../kit";

export const ruleVerdict = (
  allowed: boolean | null,
  fee: { amountMinor: number; currency: string } | null,
  range?: {
    currency: string;
    maximumAmountMinor: number;
    minimumAmountMinor: number;
  } | null
): string => {
  if (allowed === false) {
    return "Not permitted";
  }

  if (allowed === null) {
    return "Not reported by the airline";
  }

  if (range && range.minimumAmountMinor < range.maximumAmountMinor) {
    return `Allowed, fee ${formatMinor(range.minimumAmountMinor, range.currency)}–${formatMinor(range.maximumAmountMinor, range.currency)}`;
  }

  if (!fee) {
    return "Allowed; fee not reported";
  }

  return fee.amountMinor === 0
    ? "Allowed, no fee"
    : `Allowed, fee ${formatMinor(fee.amountMinor, fee.currency)}`;
};
