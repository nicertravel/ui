import dayjs from "dayjs";

import { getLayoverDuration } from "../shared/utils";
import type { SegmentDetailFlightOffer as FlightOffer } from "../types";

type OfferSlice = FlightOffer["slices"][number];

/** Days between the slice's local departure and arrival: the "+1" on a red-eye. */
export const dayShift = (slice: OfferSlice): number => {
  const departure = slice.segments[0]?.departure.localDateTime;
  const arrival = slice.segments.at(-1)?.arrival.localDateTime;

  return departure && arrival
    ? dayjs(arrival.slice(0, 10)).diff(dayjs(departure.slice(0, 10)), "day")
    : 0;
};

/** A legal or holding suffix after the name travelers know ("LATAM Airlines Group"). */
const LEGAL_SUFFIX =
  /[,\s]+(?:s\.?a\.?(?:\s+de\s+c\.?v\.?)?|s\.?p\.?a\.?|inc\.?|incorporated|limited|ltd\.?|p\.?l\.?c\.?|ag|llc|corp\.?|corporation|co\.?|company|group|gmbh|oyj|asa|n\.?v\.?|b\.?v\.?)$/iu;

/**
 * The names travelers know the most-flown airlines by, by IATA code, where
 * the reference name is a legal entity ("Deutsche Lufthansa AG"), an old
 * brand ("Alitalia" for ITA Airways) or both names at once ("SWISS
 * International Air Lines Ltd. / Swiss").
 */
const BRAND_NAMES: Record<string, string> = {
  A3: "Aegean",
  AA: "American",
  AC: "Air Canada",
  AD: "Azul",
  AF: "Air France",
  AI: "Air India",
  AM: "Aeroméxico",
  AR: "Aerolíneas Argentinas",
  AS: "Alaska",
  AT: "Royal Air Maroc",
  AV: "Avianca",
  AY: "Finnair",
  AZ: "ITA Airways",
  B6: "JetBlue",
  BA: "British Airways",
  BR: "EVA Air",
  CA: "Air China",
  CI: "China Airlines",
  CM: "Copa",
  CX: "Cathay Pacific",
  CZ: "China Southern",
  DL: "Delta",
  DY: "Norwegian",
  EI: "Aer Lingus",
  EK: "Emirates",
  ET: "Ethiopian",
  EY: "Etihad",
  F9: "Frontier",
  FI: "Icelandair",
  FR: "Ryanair",
  G3: "GOL",
  H2: "SKY",
  HA: "Hawaiian",
  HU: "Hainan Airlines",
  HX: "Hong Kong Airlines",
  IB: "Iberia",
  JA: "JetSMART",
  JL: "Japan Airlines",
  KE: "Korean Air",
  KL: "KLM",
  KQ: "Kenya Airways",
  LA: "LATAM",
  LG: "Luxair",
  LH: "Lufthansa",
  LO: "LOT",
  LX: "SWISS",
  MH: "Malaysia Airlines",
  MS: "EgyptAir",
  MU: "China Eastern",
  NH: "ANA",
  NK: "Spirit",
  NZ: "Air New Zealand",
  OS: "Austrian",
  OZ: "Asiana",
  P5: "Wingo",
  PR: "Philippine Airlines",
  QF: "Qantas",
  QR: "Qatar Airways",
  RJ: "Royal Jordanian",
  RO: "TAROM",
  SA: "South African",
  SK: "SAS",
  SN: "Brussels Airlines",
  SQ: "Singapore Airlines",
  SV: "Saudia",
  SY: "Sun Country",
  TG: "Thai",
  TK: "Turkish Airlines",
  TP: "TAP Air Portugal",
  U2: "easyJet",
  UA: "United",
  UX: "Air Europa",
  VB: "Viva Aerobus",
  VN: "Vietnam Airlines",
  VS: "Virgin Atlantic",
  VY: "Vueling",
  W6: "Wizz Air",
  WN: "Southwest",
  WS: "WestJet",
  Y4: "Volaris",
  ZH: "Shenzhen Airlines",
  "3U": "Sichuan Airlines",
};

/**
 * Reference data names airlines by their legal entity ("Turkish Airlines
 * Inc.", "Aerovias del Continente Americano S.A. AVIANCA", "Compania Panamena
 * de Aviacion, S.A. (COPA)"). Results show the name travelers know: the
 * brand of a well-known airline by its code, else the trading brand after a
 * legal name, the part before a " - " or " / " alias, and no legal suffix.
 */
export const airlineDisplayName = (name: string, code?: string): string => {
  const known = code ? BRAND_NAMES[code] : undefined;

  if (known) {
    return known;
  }

  const brand = /(?:S\.?A\.?|Inc\.?|Ltd\.?)\s+\(?([A-Z]{3,})\)?$/u.exec(
    name
  )?.[1];

  if (brand) {
    return brand.charAt(0) + brand.slice(1).toLowerCase();
  }

  const [first = name, ...rest] = name.split(/\s+[-–/]\s+/u);
  // "LOT - Polish Airlines": a bare code is not a name on its own.
  let short = first.length <= 3 && rest.length ? `${first} ${rest[0]}` : first;
  short = short.split(/\s+l[ií]neas\s+a[ée]reas\b/iu)[0] ?? short;

  for (let pass = 0; pass < 3; pass += 1) {
    const next = short.replace(LEGAL_SUFFIX, "").trim();

    if (next === short) {
      break;
    }

    short = next;
  }

  return short || name;
};

/**
 * A codeshare's operating airline: its brand and its own flight number
 * ("AF5678"), when it isn't the airline selling the flight, by airline or by
 * number. Null when the seller flies it. The itinerary writer fills the
 * operating fields with the seller's when there is no codeshare, so equal
 * values mean none; without a seller there is nothing to tell apart.
 */
export const operatingCarrierOf = (leg: {
  marketingCode: string | null | undefined;
  marketingNumber: string | null | undefined;
  operatingCode: string | null | undefined;
  operatingName: string | null | undefined;
  operatingNumber: string | null | undefined;
}): { flight: string | null; name: string } | null => {
  const { marketingCode, marketingNumber, operatingCode, operatingNumber } =
    leg;

  if (!(marketingCode && operatingCode)) {
    return null;
  }

  // Without the seller's number (a leg typed by hand) there is no number to
  // tell apart: only another airline makes it a codeshare.
  const sameNumber =
    !operatingNumber || !marketingNumber || operatingNumber === marketingNumber;

  if (operatingCode === marketingCode && sameNumber) {
    return null;
  }

  return {
    flight: operatingNumber ? `${operatingCode}${operatingNumber}` : null,
    name: airlineDisplayName(leg.operatingName ?? operatingCode, operatingCode),
  };
};

/**
 * "Operated by Air France as AF5678": the airline flying the plane and the
 * number it flies it under, as airlines word a codeshare; null when the
 * seller flies it.
 */
export const operatedByLabel = (
  leg: Parameters<typeof operatingCarrierOf>[0]
): string | null => {
  const operating = operatingCarrierOf(leg);

  return operating
    ? `Operated by ${operating.name}${operating.flight ? ` as ${operating.flight}` : ""}`
    : null;
};

type OfferSegment = OfferSlice["segments"][number];

/**
 * "1 → 2" when a connection lands at one terminal and leaves from another of
 * the same airport; null when either terminal is unknown or they match.
 */
export const terminalChange = (
  segment: OfferSegment,
  next: OfferSegment
): { from: string; to: string } | null => {
  const from = segment.arrival.terminal;
  const to = next.departure.terminal;

  return segment.arrival.airport.iataCode === next.departure.airport.iataCode &&
    from &&
    to &&
    from !== to
    ? { from, to }
    : null;
};

/**
 * The connection between two flights of a slice, in the one word the app
 * uses for it, "layover", where the flights name airports by code: "3 h 17
 * m layover in Miami (MIA)", with "change from Terminal 1 to Terminal 2"
 * when the terminals differ, as the confirmation email words it; landing
 * at one airport and leaving from another names both airports, with the
 * ground transfer it takes.
 */
export const layoverLabel = (
  segment: OfferSegment,
  next: OfferSegment
): string => {
  const wait = getLayoverDuration(segment.arrival.at, next.departure.at);
  const landed = segment.arrival.airport;
  const leaving = next.departure.airport;

  if (landed.iataCode !== leaving.iataCode) {
    return `${wait} layover with an airport change: ${landed.name} (${landed.iataCode}) → ${leaving.name} (${leaving.iataCode}). You arrange the ground transfer.`;
  }

  const terminals = terminalChange(segment, next);
  const layover = `${wait} layover in ${landed.city || landed.name} (${landed.iataCode})`;

  return terminals
    ? `${layover} · change from Terminal ${terminals.from} to Terminal ${terminals.to}`
    : layover;
};

/**
 * "MAD" for each connection that changes terminal inside one airport: the
 * traveler walks or rides between them, so the card warns as it warns of an
 * airport change.
 */
export const sliceTerminalChanges = ({
  segments,
}: Pick<OfferSlice, "segments">): string[] =>
  segments.slice(0, -1).flatMap((segment, index) => {
    const next = segments[index + 1];

    return next && terminalChange(segment, next)
      ? [segment.arrival.airport.iataCode]
      : [];
  });

/**
 * What a flight's fare includes in checked bags, as search returns it: "1
 * checked bag included", "No checked bag included", or "Checked bag
 * included" for a weight allowance without a count; null when the
 * provider doesn't say. Carry-on and extra bag fees come with the
 * chosen trip's details.
 */
export const checkedBagsLabel = (segment: OfferSegment): string | null => {
  const { checkedBaggageIncluded, checkedBaggagePieces } = segment.fare;

  if (checkedBaggagePieces && checkedBaggagePieces > 0) {
    return `${checkedBaggagePieces} checked ${checkedBaggagePieces === 1 ? "bag" : "bags"} included`;
  }

  if (checkedBaggagePieces === 0 || checkedBaggageIncluded === false) {
    return "No checked bag included";
  }

  return checkedBaggageIncluded ? "Checked bag included" : null;
};

/** A search segment's "Operated by …" line, by the rule every flight uses. */
export const segmentOperatedBy = (segment: OfferSegment) =>
  operatedByLabel({
    marketingCode: segment.marketingCarrier.code,
    marketingNumber: segment.flightNumber,
    operatingCode: segment.operatingCarrier?.code,
    operatingName: segment.operatingCarrier?.name,
    operatingNumber: segment.operatingFlightNumber,
  });

/**
 * An aircraft as people write it: Sabre files names in capitals ("BOEING
 * 777-300ER"), so a long word reads capitalized ("Boeing") while models,
 * codes and short makers stay as filed ("777-300ER", "A321NEO", "ATR").
 * A name already in mixed case is left alone.
 */
export const aircraftLabel = (name: string): string =>
  name === name.toUpperCase()
    ? name.replace(
        /\b([A-Z])([A-Z]{3,})\b/gu,
        (_, first: string, rest: string) => `${first}${rest.toLowerCase()}`
      )
    : name;

/** "Turkish Airlines", or "Air France + Delta" when the slice changes carrier. */
export const sliceAirlines = (slice: OfferSlice): string =>
  [
    ...new Set(
      slice.segments.map((segment) =>
        airlineDisplayName(
          segment.marketingCarrier.name,
          segment.marketingCarrier.code
        )
      )
    ),
  ].join(" + ");

const CABINS: Record<string, string> = {
  BUSINESS: "Business",
  ECONOMY: "Economy",
  FIRST: "First",
  PREMIUM_ECONOMY: "Premium Economy",
};

export const titleCase = (text: string): string =>
  text.toLowerCase().replace(/(^|[\s/-])(\p{L})/gu, (_, gap, letter) => {
    return `${gap}${letter.toUpperCase()}`;
  });

/**
 * What the slice is sold as: its cabin with its booking class and fare
 * brand ("Economy (U) · Ecofly", "Basic Economy (E)", "Business (J/C) ·
 * Classic"), the class as airlines and Avenue Two's flight tool print it.
 * Brands arrive upper-case from Sabre; one that already names the cabin
 * stands alone.
 */
export const sliceFareLabel = (slice: OfferSlice): string => {
  const cabin = [
    ...new Set(
      slice.segments.map(
        (segment) => CABINS[segment.fare.cabin] ?? segment.fare.cabin
      )
    ),
  ].join(" + ");

  const brand = [
    ...new Set(
      slice.segments.flatMap((segment) =>
        segment.fare.brand?.name ? [titleCase(segment.fare.brand.name)] : []
      )
    ),
  ].join(" + ");

  const classes = [
    ...new Set(
      slice.segments.flatMap((segment) =>
        segment.fare.bookingCode ? [segment.fare.bookingCode] : []
      )
    ),
  ].join("/");

  const withClass = (text: string) => (classes ? `${text} (${classes})` : text);

  if (!brand) {
    return withClass(cabin);
  }

  return brand.toLowerCase().includes(cabin.toLowerCase())
    ? withClass(brand)
    : `${withClass(cabin)} · ${brand}`;
};

/** "Nonstop", "1 stop", "2 stops". */
export const stopsLabel = (stops: number): string =>
  stops === 0 ? "Nonstop" : `${stops} ${stops === 1 ? "stop" : "stops"}`;

/**
 * Where the slice stops on the way, in order: each technical stop a flight
 * makes under its own number, and each connection ("BOG", or "LGA/JFK" when
 * it lands at one airport and leaves from another). Google Flights counts
 * both, so a direct flight that lands on the way is not nonstop; the stops
 * filter counts them the same way.
 */
export const sliceStopAirports = ({
  segments,
}: Pick<OfferSlice, "segments">): string[] =>
  segments.flatMap((segment, index) => {
    const technical = segment.hiddenStops.map((stop) => stop.airport.iataCode);
    const next = segments[index + 1];

    if (!next) {
      return technical;
    }

    const arrival = segment.arrival.airport.iataCode;
    const departure = next.departure.airport.iataCode;

    return [
      ...technical,
      departure === arrival ? arrival : `${arrival}/${departure}`,
    ];
  });

/** "Nonstop", or "1 stop · BOG", "2 stops · MAD, LHR". */
export const sliceStops = (slice: OfferSlice): string => {
  const stops = sliceStopAirports(slice);

  if (!stops.length) {
    return stopsLabel(0);
  }

  return `${stopsLabel(stops.length)} · ${stops.join(", ")}`;
};

/**
 * "LGA → JFK" for each connection that lands at one airport and leaves from
 * another: a ground transfer the traveler makes between them.
 */
export const sliceAirportChanges = ({
  segments,
}: Pick<OfferSlice, "segments">): string[] =>
  segments.slice(1).flatMap((segment, index) => {
    const arrival = segments[index]?.arrival.airport.iataCode;
    const departure = segment.departure.airport.iataCode;

    return arrival && arrival !== departure
      ? [`${arrival} → ${departure}`]
      : [];
  });
