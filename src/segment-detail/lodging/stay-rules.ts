/**
 * Room policies reach a lodging segment two ways: the itinerary writer stores
 * bare "True" / "False" flags (`policyFlag` in lib/itinerary/from-selection),
 * while imported and typed-in stays carry prose. One reading for both, so a
 * room is never refundable in one app and non-refundable in another.
 * `undefined` when the value says nothing either way.
 */
const readPolicy = (
  value: string | null | undefined,
  negative: RegExp
): boolean | undefined => {
  const text = value?.trim().toLowerCase();

  if (!text) {
    return undefined;
  }

  if (text === "true") {
    return true;
  }

  if (text === "false") {
    return false;
  }

  return !negative.test(text);
};

/** The refund flag is trustworthy both ways: it comes from a required boolean. */
export const isRoomRefundable = (refund: string | null | undefined) =>
  readPolicy(refund, /non-?refundable|not refundable/u);

/**
 * Breakfast is only ever asserted from a flag, never denied: older segments
 * stored "the provider did not say" as "False", so that flag means unknown.
 * Prose saying "not included" is someone's explicit word and reads as one.
 */
export const isBreakfastIncluded = (breakfast: string | null | undefined) =>
  breakfast?.trim().toLowerCase() === "false"
    ? undefined
    : readPolicy(breakfast, /not included/u);
