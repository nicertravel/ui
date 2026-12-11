import type { SegmentDetailFlightOffer as FlightOffer } from "../types";

/**
 * Shape of a journey as the UI talks about it. Purely a client concept: the
 * search API expresses the same thing as `journey.type` (`ONE_WAY` etc.), and
 * an offer does not carry it at all.
 */
export type FlightTypeValue = "multi-city" | "one-way" | "round-trip";

// This is necessary because the flight type is not provided when fetching the booking details or segment details
export const getInferredFlightType = (
  slices: FlightOffer["slices"] | undefined
): FlightTypeValue => {
  if (!(slices && slices.length)) {
    return "one-way";
  }

  const outboundSegments = slices[0]?.segments;
  const returnSegments = slices[1]?.segments;

  // if the slice length is 1, it's one-way
  if (slices.length === 1) {
    return "one-way";
  }

  // if the slice length is 2 and the origin of the first segment of the return slice is the same as the destination of the last segment of the outbound slice, it's round-trip
  if (
    slices.length === 2 &&
    slices[1].segments[0].departure.airport.name ===
      outboundSegments?.[outboundSegments.length - 1].arrival.airport.name &&
    slices[0].segments[0].departure.airport.name ===
      slices[1].segments[returnSegments.length - 1].arrival.airport.name
  ) {
    return "round-trip";
  }

  // otherwise, it's multi-city
  return "multi-city";
};

// Convert seat designator to a more readable format (e.g., "12A" -> "12 A")
/**
 * Whatever trails the last corporate suffix — "Aerovias del Continente
 * Americano S.A. AVIANCA" carries the brand glued straight after the
 * "S.A.". Nothing after the suffix means the name IS the legal name
 * ("Delta Air Lines, Inc.") and there is no shorter brand to cut to.
 */
const BRAND_AFTER_LEGAL_SUFFIX =
  /\b(?:S\.?A\.?S?|INC\.?|LTD\.?|LLC|CORP\.?|PLC|GMBH|B\.?V\.?)[\s,]+(\S.*)$/i;

/**
 * Carrier reference names often arrive doubled — the legal entity plus the
 * brand, glued with a slash ("LATAM Airlines Group S.A. / LATAM Airlines
 * Group") or just a space after the corporate suffix ("Aerovias del
 * Continente Americano S.A. AVIANCA"). A flight row only has room for one:
 * keep the brand, which is the short half.
 */
export const shortCarrierName = (name?: string | null): string => {
  if (!name) {
    return "";
  }

  const parts = name
    .split(" / ")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length > 1) {
    return parts.reduce((shortest, part) =>
      part.length < shortest.length ? part : shortest
    );
  }

  // A brand filed in brackets ("…, S.A. (COPA)") reads without them.
  const brand = BRAND_AFTER_LEGAL_SUFFIX.exec(name)?.[1]
    ?.trim()
    .replace(/^\((.+)\)$/u, "$1")
    .trim();

  return brand || name;
};

/**
 * The brand ALONE — "LATAM", "Copa", "Avianca" — for surfaces with no room
 * for "… Airlines Group": strips the generic airline suffix words off the
 * short name until a distinctive word remains. Names with no generic tail
 * ("Air France") pass through whole.
 */
const GENERIC_CARRIER_WORDS = new Set([
  "air",
  "airline",
  "airlines",
  "airways",
  "aviation",
  "co",
  "corp",
  "group",
  "inc",
  "lines",
  "ltd",
  "sa",
]);

export const carrierBrandName = (name?: string | null): string => {
  const short = shortCarrierName(name);
  const words = short.split(/\s+/).filter(Boolean);

  while (
    words.length > 1 &&
    GENERIC_CARRIER_WORDS.has(
      (words.at(-1) ?? "").toLowerCase().replace(/[.,]/g, "")
    )
  ) {
    words.pop();
  }

  return words.join(" ") || short;
};

export const readableSeatName = (name: string) =>
  name
    .slice(0)
    .replace(/([A-Z])/g, " $1")
    .trim();

// Extract seat letter from designator (e.g., "12A" -> "A")
export const seatLetter = (designator?: string) => {
  if (!designator) {
    return "";
  }

  const m = /[A-Z]$/i.exec(designator);

  return m?.[0]?.toUpperCase() || "";
};

// Extract seat row number from designator (e.g., "12A" -> "12")
export const seatRowNumber = (designator?: string) => {
  if (!designator) {
    return "";
  }

  const m = /^\d+/.exec(designator);

  return m?.[0] || "";
};

/**
 * Sabre recombines one priced fare over several schedules: same airline,
 * cabin, brand, baggage, route and total — only the clocks change. Group
 * those so four "$446.13 Avianca LIGHT" rows read as one fare with four
 * times. Anything that changes what is bought (operating carrier, stops,
 * bags, brand, refundability) keeps its own card.
 */
const offerScheduleKey = (offer: FlightOffer): string =>
  [
    offer.owner.code,
    offer.price.currency,
    offer.price.totalMinor,
    offer.cabin,
    offer.refundable ? "R" : "N",
    ...offer.slices.map((slice) =>
      [
        slice.segments[0]?.departure.airport.iataCode ?? "",
        slice.segments.at(-1)?.arrival.airport.iataCode ?? "",
        slice.segments.length,
        ...slice.segments.map((segment) =>
          [
            segment.operatingCarrier?.code ??
              segment.marketingCarrier?.code ??
              "",
            segment.fare.brand?.code ?? segment.fare.fareBasisCode ?? "",
            segment.fare.checkedBaggagePieces ?? "",
          ].join(":")
        ),
      ].join("|")
    ),
  ].join("~");

export const groupFlightOffers = <O extends FlightOffer>(
  offers: readonly O[]
): O[][] => {
  const groups = new Map<string, O[]>();

  for (const offer of offers) {
    const key = offerScheduleKey(offer);
    const bucket = groups.get(key);

    if (bucket) {
      bucket.push(offer);
    } else {
      groups.set(key, [offer]);
    }
  }

  return [...groups.values()];
};
