/** Older cached offers and immutable orders can contain conflicting supplier terms. */
export const hotelCancellationStatus = (
  allowed: boolean | null | undefined,
  rateDescriptions: readonly (string | null | undefined)[]
): boolean | null => {
  if (
    allowed === true &&
    rateDescriptions.some((text) =>
      /\bnon[\s-]*refundable\b|\bno refunds?\b/iu.test(text ?? "")
    )
  ) {
    return null;
  }

  return allowed ?? null;
};
