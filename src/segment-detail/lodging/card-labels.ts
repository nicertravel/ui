/** A hotel's accepted-card code by the card's name; an unknown code as is. */
const CARD_NAMES = new Map([
  ["AX", "American Express"],
  ["CA", "Mastercard"],
  ["IK", "Mastercard"],
  ["MC", "Mastercard"],
  ["VI", "Visa"],
  ["VS", "Visa"],
  ["DS", "Discover"],
  ["DC", "Diners Club"],
  ["JC", "JCB"],
]);

/** The cards a rate accepts, by name, each once. */
export const hotelCardLabels = (codes: readonly string[]): string[] => [
  ...new Set(codes.map((code) => CARD_NAMES.get(code) ?? code)),
];
