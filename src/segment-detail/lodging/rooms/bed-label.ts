/**
 * Providers name beds their own way — "1 King Bed", "2 Queen", "King-size
 * bed". Kept in their words, with the unit said once and in the right
 * number. A provider's missing description ("1 undefined") names nothing.
 */
export const bedLabel = (bed: string): string | null => {
  const words = bed.replace(/\s+beds?$/i, "").trim();

  if (!words || /\bundefined\b/i.test(words)) {
    return null;
  }

  const count = Number.parseInt(words, 10);

  return `${words} ${count > 1 ? "beds" : "bed"}`;
};

export const bedLabels = (beds: readonly string[] | undefined): string[] =>
  (beds ?? []).map(bedLabel).filter((label): label is string => label !== null);
