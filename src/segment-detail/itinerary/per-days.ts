import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";

import { operatingCarrierOf } from "../flights/flight-labels";
/**
 * The itinerary day by day: the view every trip screen renders, built in the
 * browser from the API's single document.
 *
 * The API answers unique segments; this mapper is what used to run in the
 * `format=per-days` handler, moved here so the contract has one shape and
 * the presentation (day grouping, labels, ongoing lodgings) lives with the
 * locale of the person reading it. A flight becomes one entry per leg
 * (`flightIndex` of `outbound-0`, `inbound-1`, …); every entry gets the first
 * date it carries, entries are sorted by that instant and attached to the
 * calendar day their date string starts with, each with a `label` the kind
 * decides — unless the stored segment has a `label` of its own, which wins.
 */
import type {
  SegmentDetailActivity,
  SegmentDetailCarRental,
  SegmentDetailCruise,
  SegmentDetailFlight,
  SegmentDetailFlightLeg as FlightItinerary,
  SegmentDetailLodging,
  SegmentDetailPurchase,
  SegmentDetailRestaurant,
  SegmentDetailSegment,
  SegmentDetailSegmentBase,
  SegmentDetailTransportation,
} from "../types";
import { getTripDays } from "./trip-days";

dayjs.extend(advancedFormat);

/** A segment of the API document: any kind, with its `purchase`. */
export type ItineraryDaySegment = SegmentDetailSegment & {
  readonly purchase: SegmentDetailPurchase;
};

/** A stay that started on an earlier day and still runs on this one. */
export interface OngoingSegment {
  type: SegmentDetailSegment["type"];
  id: string;
  hash?: string;
}

/**
 * One day of the itinerary; each segment carries its `purchase`. `S` is the
 * host's own segment type, so the days keep every field it has.
 */
export interface ProjectedItineraryDay<
  S extends ItineraryDaySegment = ItineraryDaySegment,
> {
  dayNumber: number;
  dayDate: string;
  segments: (S & {
    label: string | null;
    flightIndex?: string;
  })[];
  ongoingSegments?: OngoingSegment[];
}

/** What the mapper reads from the API document. */
export interface ItineraryDocument<
  S extends ItineraryDaySegment = ItineraryDaySegment,
> {
  itinerary: { segments: readonly S[] };
  travelersTrip: { tripStartDate: string; tripEndDate: string };
}

/** Whether a segment's date carries its time, not just the day. */
export const hasTime = (date: string): boolean => /T\d{2}:\d{2}/.test(date);

const createEventTitleFlight = (
  data: SegmentDetailFlight & {
    flight: FlightItinerary;
  }
): string => {
  const { flight } = data;

  // The airline selling it and its number, as the ticket and the flight's
  // card name it; a codeshare's operating flight after it, "DL8741 operated
  // by AF3", so the day's title and the card read the same flight.
  const number = flight.explicitNoFlightNumber
    ? ""
    : (
        flight.marketingCarrierFlightNumber ||
        flight.operatingCarrierFlightNumber ||
        ""
      ).toUpperCase();

  const carrier =
    (flight.marketingCarrierFlightNumber
      ? flight.marketingCarrier?.iataCode
      : flight.operatingCarrier?.iataCode
    )?.toUpperCase() || "";

  // Only when the title leads with the seller's number: one read from the
  // operating airline already names it.
  const operating =
    flight.explicitNoFlightNumber || !flight.marketingCarrierFlightNumber
      ? null
      : operatingCarrierOf({
          marketingCode: flight.marketingCarrier?.iataCode,
          marketingNumber: flight.marketingCarrierFlightNumber,
          operatingCode: flight.operatingCarrier?.iataCode,
          operatingName: flight.operatingCarrier?.name,
          operatingNumber: flight.operatingCarrierFlightNumber,
        });

  const sold =
    number && !number.startsWith(carrier) ? `${carrier}${number}` : number;

  const flightLabel =
    sold && operating
      ? `${sold} operated by ${operating.flight ?? operating.name}`
      : sold;

  const route = [
    flight.origin.iataCode || flight.origin.name,
    flight.destination.iataCode || flight.destination.name,
  ]
    .map((place) => place || "Unknown airport")
    .join(" - ");

  const instant = flight.departingAt || flight.arrivingAt || data.startDateTime;

  const date = instant
    ? dayjs(instant).format(instant.length === 10 ? "MMM Do" : "MMM Do h:mm A")
    : "Date unknown";

  return `${flightLabel || data.title || "Flight"} / ${route} / ${flight.departingAt ? "" : "Arrives "}${date}`;
};

const RELEVANT_START_DATE_FIELDS = [
  "departureDateTime",
  "returnDepartureDateTime",
  "checkinDate",
  "startDateTime",
];

const RELEVANT_END_DATE_FIELDS = [
  "arrivalDateTime",
  "returnArrivalDateTime",
  "checkoutDate",
  "endDateTime",
];

/** "<title> / <from> - <to> / " — the shared prefix of transport-like segments. */
const routeLabel = (segment: {
  title?: string | null;
  departureLocation?: { name?: string | null } | null;
  arrivalLocation?: { name?: string | null } | null;
}): string => {
  let label = "";

  if (segment.title) {
    label += `${segment.title} / `;
  }

  if (segment.departureLocation?.name) {
    label += segment.departureLocation.name;
    label += segment.arrivalLocation?.name
      ? ` - ${segment.arrivalLocation.name} / `
      : " / ";
  }

  return label;
};

//Eg: Hilton Puerto Madero / Buenos Aires / Mar 13th - Mar 25th / 4 guests
const lodgingTitle = (segment: SegmentDetailLodging): string => {
  const city =
    segment.location?.city ||
    (segment?.location?.fullAddress || "").split(",")[0];

  return `${segment.lodge?.name || segment.title || "Stay"} / ${city} / ${dayjs(segment.checkinDate).format("MMM Do")} - ${dayjs(
    segment.checkoutDate
  ).format("MMM Do")}`;
};

//Hertz / Medium SUV / Feb 13th / 7 days
const carRentalTitle = (segment: SegmentDetailCarRental): string => {
  let label = "";

  if (segment.title) {
    label += `${segment.title} / `;
  }

  if (segment.pickup?.name) {
    label += `${segment.pickup.name} / `;
  }

  return `${label}${dayjs(segment.startDateTime).format("MMM Do")}`;
};

/**
 * A document's date-only service must not acquire a fabricated midnight, nor
 * a day saved without its time ("2026-12-24T").
 */
const serviceDateLabel = (date?: string | null): string =>
  date
    ? dayjs(date.slice(0, hasTime(date) ? undefined : 10)).format(
        hasTime(date) ? "MMM Do h:mm A" : "MMM Do"
      )
    : "";

//CalPep / Feb 24th 7:00 PM / 4 diner
const restaurantTitle = (segment: SegmentDetailRestaurant): string => {
  const name = segment.location?.name || segment.title;
  const label = name ? `${name} / ` : "";

  return `${label} ${serviceDateLabel(segment.startDateTime)}`;
};

//Visit the zoo / Buenos Aires / Feb 24th 3 PM / Open duration / 3 tickets
const activityTitle = (segment: SegmentDetailActivity): string => {
  let label = "";

  if (segment.title && segment.title.length > 0) {
    label += `${segment.title} / `;
  }

  if (segment.location?.city) {
    label += `${segment.location.city} / `;
  }

  return `${label} ${serviceDateLabel(segment.startDateTime)}`;
};

// A label's date part, as the titles above write it: "Dec 27th 9:00 AM",
// "Mar 13th - Mar 25th", "Arrives Nov 27th 10:00 PM".
const LABEL_DATE = /^(Arrives )?[A-Z][a-z]{2} \d/;

/**
 * A segment label's name and its date, the last " / " part, so a header can
 * cut a long name and keep the date whole. A label without a date is all
 * name.
 */
export const labelParts = (label: string): { name: string; when?: string } => {
  const cut = label.lastIndexOf(" / ");
  const when = cut === -1 ? "" : label.slice(cut + 3).trim();

  return LABEL_DATE.test(when)
    ? { name: label.slice(0, cut).trim(), when }
    : { name: label };
};

/** The label of a segment, or null when its kind has none. */
const createEventTitle = (data: SegmentDetailSegmentBase): string | null => {
  switch (data.type) {
    case "lodging": {
      return lodgingTitle(data as SegmentDetailLodging);
    }

    case "car_rental": {
      return carRentalTitle(data as SegmentDetailCarRental);
    }

    case "transportation": {
      //Greyhound bus / Las vegas Central - Santa Monica dock / Feb 17th 3:00 PM
      const segment = data as SegmentDetailTransportation;

      return `${routeLabel(segment)} ${serviceDateLabel(segment.startDateTime)}`;
    }

    case "cruise": {
      //Carnival / Miami - Bermudas / Feb 24th / 3 nights / 4 travelers
      const segment = data as SegmentDetailCruise;
      // The cruise form saves its sailing as the segment's start and end;
      // departureDateTime is only read for older cruises that set it.
      const sails = segment.departureDateTime ?? segment.startDateTime;

      return `${routeLabel(segment)} ${sails ? dayjs(sails).format("MMM Do") : ""}`;
    }

    case "restaurant": {
      return restaurantTitle(data as SegmentDetailRestaurant);
    }

    case "custom":
    case "activity": {
      return activityTitle(data as SegmentDetailActivity);
    }

    default: {
      return null;
    }
  }
};

/** The itinerary's days, each with the segments that start on it. */
export const toPerDays = <S extends ItineraryDaySegment>(
  document: ItineraryDocument<S>
): ProjectedItineraryDay<S>[] => {
  const tripDays = getTripDays(
    document.travelersTrip.tripStartDate,
    document.travelersTrip.tripEndDate
  );

  let segments: (S & {
    dateStartUnique: string;
    dateEndUnique: string;
    flight?: FlightItinerary;
    flightIndex?: string;
  })[] = [];

  for (const segment of document.itinerary.segments) {
    if (segment.type === "flight") {
      const flightSegment = segment as SegmentDetailFlight;

      for (const [leg, flights] of [
        ["outbound", flightSegment.outbound],
        ["inbound", flightSegment.inbound],
      ] as const) {
        for (const [index, flight] of (flights ?? []).entries()) {
          segments.push({
            ...segment,
            dateEndUnique: flight.arrivingAt || flight.departingAt,
            dateStartUnique:
              flight.departingAt ||
              flight.arrivingAt ||
              segment.startDateTime ||
              "",
            flight,
            flightIndex: `${leg}-${index}`,
          });
        }
      }

      continue;
    }

    segments.push({
      ...segment,
      dateEndUnique: RELEVANT_END_DATE_FIELDS.map(
        (field) => segment[field as keyof typeof segment]
      ).find(Boolean) as string,
      dateStartUnique: RELEVANT_START_DATE_FIELDS.map(
        (field) => segment[field as keyof typeof segment]
      ).find(Boolean) as string,
    });
  }

  // Undated entries sort after every dated one and keep their relative
  // order. The API's comparator returned NaN for them, which let each engine
  // (V8, JavaScriptCore, SpiderMonkey) pick its own order; this one is total,
  // so every browser lays the day out the same way, by date.
  const instant = (value: string | undefined): number => {
    const time = new Date(value ?? "").getTime();

    return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
  };

  segments = [...segments].sort((a, b) => {
    const [left, right] = [
      instant(a.dateStartUnique),
      instant(b.dateStartUnique),
    ];

    if (left < right) {
      return -1;
    }

    return left > right ? 1 : 0;
  });

  return tripDays.map((day, index) => {
    const daySegments = segments
      .filter((segment) => segment.dateStartUnique?.startsWith(day))
      .map((segment) => ({
        label:
          segment.type === "flight" && segment.flight
            ? createEventTitleFlight({
                ...(segment as SegmentDetailFlight),
                flight: segment.flight,
              })
            : createEventTitle(segment) || "",
        ...segment,
        dateEndUnique: undefined,
        dateStartUnique: undefined,
        flight: undefined,
      }));

    const ongoingSegments: OngoingSegment[] = [];

    for (const segment of segments) {
      if (segment.type !== "lodging") {
        continue;
      }

      const segmentStartDate = dayjs(segment.dateStartUnique).format(
        "YYYY-MM-DD"
      );

      const segmentEndDate = dayjs(segment.dateEndUnique).format("YYYY-MM-DD");
      const currentDay = day;

      const isSegmentActiveToday =
        currentDay >= segmentStartDate && currentDay <= segmentEndDate;

      const segmentStartedToday = segmentStartDate === currentDay;
      const isMultiDay = segmentStartDate !== segmentEndDate;

      if (isSegmentActiveToday && !segmentStartedToday && isMultiDay) {
        const segmentId = segment.flightIndex
          ? `${segment.id}-${segment.flightIndex}`
          : segment.id;

        ongoingSegments.push({
          hash: segment.hash,
          id: segmentId,
          type: segment.type,
        });
      }
    }

    return {
      dayDate: day,
      dayNumber: index + 1,
      ongoingSegments,
      segments: daySegments,
    };
  });
};
