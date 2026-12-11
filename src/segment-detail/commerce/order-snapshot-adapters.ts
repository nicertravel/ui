import { airlineLogoUrl } from "../shared/airline-logo";
import type {
  SegmentDetailFlightOffer as FlightOffer,
  SegmentDetailOrder as Order,
} from "../types";

type FlightSnapshot = Extract<Order["productSnapshot"], { kind: "FLIGHT" }>;

type SnapshotLeg = FlightSnapshot["slices"][number]["legs"][number];

type OfferSlice = FlightOffer["slices"][number];

/**
 * The order snapshot keeps only the carrier's code and name — a live offer
 * also carries `logoAssetReference`, rebuilt here from the code.
 */
const toCarrier = (carrier: { code: string; name: string | null }) => ({
  code: carrier.code,
  logoAssetReference: airlineLogoUrl(carrier.code),
  name: carrier.name ?? carrier.code,
});

const toSegment = (leg: SnapshotLeg) =>
  ({
    aircraft: leg.aircraft
      ? {
          code: leg.aircraft.code,
          manufacturer: null,
          model: null,
          name: leg.aircraft.name ?? leg.aircraft.code,
        }
      : null,
    arrival: leg.arrival,
    codeshare: Boolean(leg.operatingCarrier),
    departure: leg.departure,
    distanceMiles: null,
    durationMinutes: leg.durationMinutes,
    fare: {
      bookingCode: leg.bookingClass ?? null,
      brand: null,
      cabin: leg.cabin,
      checkedBaggagePieces:
        leg.baggage?.find((bag) => bag.type === "CHECKED")?.pieces ?? null,
      fareBasisCode: leg.fareBasisCode ?? null,
    },
    flightNumber: leg.marketingFlightNumber,
    hiddenStops: leg.hiddenStops ?? [],
    marketingCarrier: toCarrier(leg.marketingCarrier),
    operatingCarrier: leg.operatingCarrier
      ? toCarrier(leg.operatingCarrier)
      : null,
    operatingFlightNumber: leg.operatingFlightNumber ?? null,
    segmentReference: leg.legId,
  }) as unknown as OfferSlice["segments"][number];

/**
 * A purchased flight, in the shape the search's `<Flight>` component reads.
 *
 * The order stores its own snapshot of what was bought while the itinerary
 * component speaks the offer model. They describe the same flight with
 * slightly different names, so the snapshot is translated into it rather than
 * a second flight renderer being built — one that would drift from the one
 * travelers already know from search.
 */
export const toOfferSlices = (snapshot: FlightSnapshot): OfferSlice[] =>
  (snapshot.slices ?? []).map(
    (slice) =>
      ({
        connectionCount: Math.max(slice.legs.length - 1, 0),
        durationMinutes: slice.durationMinutes,
        overnight:
          slice.legs.at(-1)?.arrival.localDateTime.slice(0, 10) !==
          slice.legs[0]?.departure.localDateTime.slice(0, 10),
        segments: slice.legs.map(toSegment),
        sliceReference: slice.sliceId,
      }) as unknown as OfferSlice
  );
