import dayjs from "dayjs";
import durationPlugin from "dayjs/plugin/duration";

import { toOfferSlices } from "../../commerce/order-snapshot-adapters";
import { airlineLogoUrl } from "../../shared/airline-logo";
import { getInferredFlightType } from "../../shared/flight-utils";
import { getLayoverDuration } from "../../shared/utils";
import type {
  SegmentDetailFlightMeal,
  SegmentDetailFlightOffer as FlightOffer,
  SegmentDetailFlightLeg as FlightItinerary,
} from "../../types";
import {
  aircraftLabel,
  airlineDisplayName,
  layoverLabel,
  operatedByLabel,
  sliceStopAirports,
  stopsLabel,
} from "../flight-labels";

dayjs.extend(durationPlugin);

/**
 * One flight journey, whatever it was read from — a live offer, an itinerary
 * segment or a booked order. The adapters below are the only place each
 * source is interpreted; FlightJourney only draws this shape. A new field on
 * the flight card is one field here, set in each adapter.
 */
export interface JourneyLeg {
  arrival: JourneyPoint;
  carrier: { logo?: string | null; name?: string | null };
  /** The local day the leg flies, for the card's date. */
  date?: string;
  departure: JourneyPoint;
  /** After the carrier: flight number, aircraft, cabin and fare. */
  details: string[];
  durationMinutes?: number;
  /** Refuelling or technical stops inside the leg, already worded. */
  hiddenStops: string[];
  /**
   * A codeshare's operating airline and number, "Operated by Air France
   * AF5678": the carrier and its number above are the airline selling it,
   * as the ticket and the booking name them.
   */
  operatedBy?: string;
}

export interface JourneyPoint {
  /** `JFK (John F Kennedy International)`. */
  airport: string;
  /** Naive local datetime; absent when the source only knows the day. */
  time?: string;
}

export interface JourneySlice {
  /** Between each leg and the next: the connection, worded; absent when unknown. */
  connections: (string | undefined)[];
  durationMinutes?: number;
  /** "Outbound", "Return", "Flight 2". */
  label: string;
  legs: JourneyLeg[];
  stops: string;
}

type OfferSlice = FlightOffer["slices"][number];

type FlightType = string | null | undefined;

const DATE_ONLY_LENGTH = 10;
const MINUTES_PER_HOUR = 60;

const CABIN_LABELS: Record<string, string> = {
  BUSINESS: "Business",
  ECONOMY: "Economy",
  FIRST: "First Class",
  PREMIUM_ECONOMY: "Premium Economy",
};

const FLIGHT_TYPE_LABELS: Record<string, string> = {
  "multi-city": "Multi-city",
  "one-way": "One-way",
  "round-trip": "Round-trip",
};

export const formatJourneyMinutes = (minutes: number): string =>
  `${Math.floor(minutes / MINUTES_PER_HOUR)} h ${Math.round(minutes % MINUTES_PER_HOUR)} m`;

/** "Round-trip", "One-way", "Multi-city" — the one wording for a flight's shape. */
export const flightTypeLabel = (flightType: FlightType): string =>
  FLIGHT_TYPE_LABELS[flightType ?? ""] ?? "One-way";

/** "Round-trip flight to Paris" — the search detail's headline, everywhere. */
export const flightTitle = (
  flightType: FlightType,
  destination?: string | null
): string | null =>
  destination
    ? `${flightTypeLabel(flightType)} flight to ${destination}`
    : null;

// Offers ────────────────────────────────────────────────────────────────────

const MEAL_LABELS: Record<SegmentDetailFlightMeal, string> = {
  BREAKFAST: "Breakfast",
  DINNER: "Dinner",
  FOR_PURCHASE: "Food for purchase",
  LUNCH: "Lunch",
  MEAL: "Meal",
  NONE: "No meal service",
  REFRESHMENTS: "Refreshments",
  SNACK: "Snack",
};

/** "Lunch and snack": what the booking class serves, as one detail. */
const mealsLabel = (meals: readonly SegmentDetailFlightMeal[] | undefined) => {
  const labels = (meals ?? []).map((meal, index) =>
    index === 0 ? MEAL_LABELS[meal] : MEAL_LABELS[meal].toLowerCase()
  );

  if (labels.length <= 1) {
    return labels[0];
  }

  return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
};

/** Airlines report at most 9 seats, so only fewer says something. */
const FEW_SEATS = 9;

/** "4 seats left" when the booking class is running out. */
const seatsLeftLabel = (seats: number | null | undefined) =>
  seats && seats < FEW_SEATS
    ? `${seats} ${seats === 1 ? "seat" : "seats"} left`
    : undefined;

/** "Outbound", "Return", "Flight 2": what a live offer's slice is called. */
export const offerSliceLabel = (
  flightType: FlightType,
  index: number
): JourneySlice["label"] => {
  if (flightType === "multi-city") {
    return `Flight ${index + 1}`;
  }

  return flightType === "round-trip" && index === 1 ? "Return" : "Outbound";
};

/** The connection, worded as the result card's info words it. */
const offerConnection = layoverLabel;

/** A live offer's slices (search results and the search detail). */
export const slicesFromOffer = (
  slices: OfferSlice[] | undefined
): JourneySlice[] => {
  const flightType = getInferredFlightType(slices);

  return (slices ?? []).map((slice, index) => ({
    connections: slice.segments
      .slice(0, -1)
      .map((segment, i) => offerConnection(segment, slice.segments[i + 1])),
    durationMinutes: slice.durationMinutes,
    label: offerSliceLabel(flightType, index),
    legs: slice.segments.map((segment) => {
      // The airline selling it, whose number is on the ticket; a codeshare's
      // operating airline reads on its own line.
      const carrier = segment.marketingCarrier;

      const operatedBy = operatedByLabel({
        marketingCode: carrier.code,
        marketingNumber: segment.flightNumber,
        operatingCode: segment.operatingCarrier?.code,
        operatingName: segment.operatingCarrier?.name,
        operatingNumber: segment.operatingFlightNumber,
      });

      return {
        arrival: {
          airport: `${segment.arrival.airport.iataCode} (${segment.arrival.airport.name})`,
          time: segment.arrival.localDateTime,
        },
        carrier: {
          logo: carrier.logoAssetReference,
          name: airlineDisplayName(carrier.name, carrier.code),
        },
        date: segment.departure.localDateTime,
        departure: {
          airport: `${segment.departure.airport.iataCode} (${segment.departure.airport.name})`,
          time: segment.departure.localDateTime,
        },
        details: [
          `${carrier.code}${segment.flightNumber}`,
          CABIN_LABELS[segment.fare.cabin],
          segment.fare.bookingCode
            ? `Class ${segment.fare.bookingCode}`
            : undefined,
          seatsLeftLabel(segment.fare.seatsLeft),
          mealsLabel(segment.fare.meals),
          // Last, as on an itinerary: the one detail a narrow card may trail.
          segment.aircraft ? aircraftLabel(segment.aircraft.name) : undefined,
        ].filter((detail): detail is string => Boolean(detail)),
        durationMinutes: segment.durationMinutes,
        hiddenStops: segment.hiddenStops.map(
          (stop) =>
            `${formatJourneyMinutes(stop.durationMinutes)} stop in ${stop.airport.iataCode} (${stop.airport.name})`
        ),
        ...(operatedBy ? { operatedBy } : {}),
      };
    }),
    stops: stopsLabel(sliceStopAirports(slice).length),
  }));
};

/** A booked order's flight — the same reading its offer had in search. */
export const slicesFromOrder = (
  snapshot: Parameters<typeof toOfferSlices>[0]
): JourneySlice[] => slicesFromOffer(toOfferSlices(snapshot));

// Itineraries ───────────────────────────────────────────────────────────────

/**
 * Every datetime on an itinerary segment is naive-local (the writer strips
 * the timezone), and a leg dragged between days is rewritten to a bare
 * `YYYY-MM-DD`. Anything narrower than a full timestamp has no clock to show.
 */
const hasTime = (value?: string | null): value is string =>
  Boolean(value) && (value as string).length > DATE_ONLY_LENGTH;

/**
 * `duration` is copied verbatim from the provider and is only documented as
 * ISO-8601 — a non-ISO value yields NaN from `dayjs.duration()`, and
 * undefined lets the card drop the label instead of printing "NaN h NaN m".
 */
const isoMinutes = (iso?: string | null): number | undefined => {
  if (!iso) {
    return;
  }

  const minutes = dayjs.duration(iso).asMinutes();

  return Number.isFinite(minutes) ? minutes : undefined;
};

/** The airline selling the leg, as its ticket names it; else the one flying it. */
const carrierOf = (leg: FlightItinerary) =>
  leg.marketingCarrier ?? leg.operatingCarrier;

const flightNumberLabel = (leg: FlightItinerary): string | undefined => {
  if (leg.explicitNoFlightNumber) {
    return;
  }

  const number = leg.marketingCarrier
    ? leg.marketingCarrierFlightNumber
    : leg.operatingCarrierFlightNumber;

  return number ? `${carrierOf(leg)?.iataCode ?? ""}${number}` : undefined;
};

/** A codeshare's operating airline and number, as a live offer words it. */
const itineraryOperatedBy = (leg: FlightItinerary): string | null =>
  leg.explicitNoFlightNumber
    ? null
    : operatedByLabel({
        marketingCode: leg.marketingCarrier?.iataCode,
        marketingNumber: leg.marketingCarrierFlightNumber,
        operatingCode: leg.operatingCarrier?.iataCode,
        operatingName: leg.operatingCarrier?.name,
        operatingNumber: leg.operatingCarrierFlightNumber,
      });

/**
 * The cabin, as the search card names it. The fare's brand reads on its own
 * card right below, so the leg's line stays short.
 */
const cabinLabel = (leg: FlightItinerary): string | undefined =>
  leg.cabin ? CABIN_LABELS[leg.cabin] : undefined;

const airportLabel = (location: FlightItinerary["origin"]): string => {
  const code = location.iataCode ?? "—";

  return location.name ? `${code} (${location.name})` : code;
};

/**
 * A layover only exists when the next leg leaves from the airport this one
 * lands at — both timestamps are naive-local, which is only safe to diff when
 * they share an airport (and so a timezone).
 */
const isLayover = (current: FlightItinerary, next: FlightItinerary): boolean =>
  Boolean(current.destination.iataCode) &&
  current.destination.iataCode === next.origin.iataCode &&
  hasTime(current.arrivingAt) &&
  hasTime(next.departingAt);

const itineraryConnection = (
  current: FlightItinerary,
  next: FlightItinerary
): string | undefined => {
  if (!(isLayover(current, next) && current.arrivingAt)) {
    return;
  }

  // As a live offer words it: "layover in Miami (MIA)".
  const { city, iataCode, name } = current.destination;
  const place = city || name || iataCode;

  const airport =
    iataCode && place !== iataCode ? `${place} (${iataCode})` : place;

  return `${getLayoverDuration(current.arrivingAt, next.departingAt)} layover in ${airport}`;
};

/**
 * The legs' own ISO durations plus the layovers between them. Diffing first
 * departure against last arrival would be wrong on any cross-timezone flight,
 * because the offsets have been stripped from both.
 */
const itineraryMinutes = (legs: FlightItinerary[]): number | undefined => {
  if (legs.length === 0) {
    return;
  }

  let minutes = 0;

  for (const [index, leg] of legs.entries()) {
    const legMinutes = isoMinutes(leg.duration);

    if (legMinutes === undefined) {
      return;
    }

    minutes += legMinutes;

    const next = legs[index + 1];

    if (!next) {
      continue;
    }

    if (!(isLayover(leg, next) && leg.arrivingAt)) {
      return;
    }

    minutes += dayjs(next.departingAt).diff(dayjs(leg.arrivingAt), "minute");
  }

  return minutes;
};

/**
 * What to call the two leg groups. The writer flattens a multi-city itinerary
 * into the same outbound/inbound pair a round trip uses, so "Return" would
 * mislabel a leg that lands somewhere new — those read as numbered flights
 * instead, the way the search detail titles them. The heuristic backs up the
 * stored flightType: an inbound that doesn't land back at the origin is no
 * return.
 */
export const itineraryLegLabels = (
  outbound: FlightItinerary[],
  inbound: FlightItinerary[],
  flightType?: FlightType
): [string, string] => {
  const home = outbound[0]?.origin.iataCode;
  const landsAt = inbound.at(-1)?.destination.iataCode;
  const returnsHome = Boolean(home && landsAt && home === landsAt);

  const multiCity =
    flightType === "multi-city" || (inbound.length > 0 && !returnsHome);

  return multiCity ? ["Flight 1", "Flight 2"] : ["Outbound", "Return"];
};

const itinerarySlice = (
  label: string,
  legs: FlightItinerary[]
): JourneySlice => ({
  connections: legs
    .slice(0, -1)
    .map((leg, i) => itineraryConnection(leg, legs[i + 1])),
  durationMinutes: itineraryMinutes(legs),
  label,
  legs: legs.map((leg) => {
    const carrier = carrierOf(leg);
    const operatedBy = itineraryOperatedBy(leg);

    return {
      arrival: {
        airport: airportLabel(leg.destination),
        time: hasTime(leg.arrivingAt) ? leg.arrivingAt : undefined,
      },
      // A leg typed by hand or read from a confirmation keeps only the code.
      carrier: {
        logo: carrier?.logoSymbolUrl || airlineLogoUrl(carrier?.iataCode),
        name: carrier?.name,
      },
      date: leg.departingAt || leg.arrivingAt || undefined,
      departure: {
        airport: airportLabel(leg.origin),
        time: hasTime(leg.departingAt) ? leg.departingAt : undefined,
      },
      // The aircraft goes last: it is the one detail a narrow card may
      // trail off on.
      details: [flightNumberLabel(leg), cabinLabel(leg), leg.aircraft].filter(
        (detail): detail is string => Boolean(detail)
      ),
      durationMinutes: isoMinutes(leg.duration),
      hiddenStops: [],
      ...(operatedBy ? { operatedBy } : {}),
    };
  }),
  // A technical stop is a stop, as in search; a leg typed by hand has none.
  stops: stopsLabel(
    legs.reduce(
      (total, leg) => total + (leg.hiddenStops?.length ?? 0),
      Math.max(legs.length - 1, 0)
    )
  ),
});

/**
 * An itinerary flight segment's legs (the advisor's and the traveler's trip).
 * `keep` narrows the legs shown — the public page's one day at a time — while
 * the slices are still named from the whole flight, so a return leg reads
 * "Return" on its own day too.
 */
export const slicesFromItinerary = (
  outbound: FlightItinerary[] | null | undefined,
  inbound: FlightItinerary[] | null | undefined,
  flightType?: FlightType,
  keep: (leg: FlightItinerary) => boolean = () => true
): JourneySlice[] => {
  const [outboundLabel, inboundLabel] = itineraryLegLabels(
    outbound ?? [],
    inbound ?? [],
    flightType
  );

  const shownOutbound = (outbound ?? []).filter(keep);
  const shownInbound = (inbound ?? []).filter(keep);

  return [
    ...(shownOutbound.length
      ? [itinerarySlice(outboundLabel, shownOutbound)]
      : []),
    ...(shownInbound.length
      ? [itinerarySlice(inboundLabel, shownInbound)]
      : []),
  ];
};
