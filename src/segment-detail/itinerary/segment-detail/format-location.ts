import type { SegmentDetailLocation as Location } from "../../types";

/**
 * One address line for a segment location.
 *
 * `fullAddress` wins when present — manual segments always carry it, and
 * `mapLocationForItinerary` now forwards it from offers too (Sabre depots
 * name a fullAddress while their plain `address` is empty). The parts
 * fallback covers older segments saved before that. Coordinates are
 * deliberately ignored — the mapper defaults them to `0`.
 */
export const formatLocation = (location?: Location | null): string => {
  if (!location) {
    return "";
  }

  if (location.fullAddress) {
    return location.fullAddress;
  }

  return [location.address, location.city, location.state, location.country]
    .filter(Boolean)
    .join(", ");
};
