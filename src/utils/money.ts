// Money as the Nicer apps show it: amounts arrive in a currency's minor units.

/**
 * An amount in cents of a two-decimal currency, as "$1,234.50" (or "$1,235"
 * with `hideDecimals`). An absent currency code reads as USD: Intl throws on
 * one instead of falling back, which would take down the page.
 */
export function formatCurrency(
  amount: number,
  currency: string,
  hideDecimals?: boolean
): string {
  return new Intl.NumberFormat("en-US", {
    currency: currency || "USD",
    maximumFractionDigits: hideDecimals ? 0 : 2,
    style: "currency",
  }).format(amount / 100);
}

/**
 * How many minor units make one major unit of `currency`: 100 for USD, but 1
 * for the zero-decimal currencies (JPY, KRW, CLP, ISK…).
 */
export const minorUnitsPerMajor = (currency: string): number => {
  const { maximumFractionDigits } = new Intl.NumberFormat("en-US", {
    currency,
    style: "currency",
  }).resolvedOptions();

  return 10 ** (maximumFractionDigits ?? 2);
};

/**
 * An amount already in `currency`'s minor units (`totalMinor`, `amountMinor`).
 * Unlike `formatCurrency`, which always divides by 100, ¥12 000 stays ¥12,000.
 * An absent currency code reads as USD.
 */
export function formatMinor(
  amountMinor: number,
  currency: string,
  hideDecimals?: boolean
): string {
  const code = currency || "USD";

  return new Intl.NumberFormat("en-US", {
    currency: code,
    ...(hideDecimals ? { maximumFractionDigits: 0 } : {}),
    style: "currency",
  }).format(amountMinor / minorUnitsPerMajor(code));
}
