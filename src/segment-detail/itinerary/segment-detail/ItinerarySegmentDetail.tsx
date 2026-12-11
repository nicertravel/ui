import type { ReactNode } from "react";

import ActivityDetail from "../../activities/ActivityDetail";
import { mappablePoints, SegmentPointsMap } from "../../map/RouteEndsMap";
import type { AirportLookup } from "../../map/use-airport-coordinates";
import type {
  SegmentDetailActivity,
  SegmentDetailCarRental,
  SegmentDetailCruise,
  SegmentDetailCustom,
  SegmentDetailFlight,
  SegmentDetailLodging,
  SegmentDetailRestaurant,
  SegmentDetailSegment,
  SegmentDetailTransportation,
} from "../../types";
import CarRentalPanel from "./CarRentalPanel";
import FlightItineraryModule from "./FlightItineraryModule";
import FlightPanel from "./FlightPanel";
import { formatLocation } from "./format-location";
import LodgingItinerary from "./lodging/LodgingItinerary";
import SegmentPanel from "./SegmentPanel";
import CarRental from "./types/CarRental";
import Cruise from "./types/Cruise";
import Custom from "./types/Custom";
import Restaurant from "./types/Restaurant";
import Transportation from "./types/Transportation";

/** What only the advisor's itinerary adds to a segment, in edit mode. */
export interface AdvisorBlocks {
  /** Booking status, references and travelers once it's bought. */
  booking?: ReactNode;
  /** The segment's own editable fields (dates, meeting points…). */
  editor?: ReactNode;
  /** The advisor's insights and files. */
  insights?: ReactNode;
}

interface Props {
  advisor?: AdvisorBlocks;
  /**
   * Edit mode: finds a flight's airports for its map — a stored flight keeps
   * no coordinates, and the airport search is the host's.
   */
  airportLookup?: AirportLookup;
  /** Edit mode: a flight's or a stay's earning row ("Estimated gross commission"). */
  commissionLabel?: string;
  /** What the host still renders itself for a type this view doesn't cover. */
  fallback?: ReactNode;
  /** The public page shows a flight one day at a time: the legs leaving then. */
  flightDay?: string;
  /** Rendered in the segment's "How to get there" — see ActivityDetail. */
  locationMap?: ReactNode;
  /** The host's public Mapbox token, for every map the segment draws. */
  mapboxToken: string;
  /**
   * "read" is the traveler's trip and the public page: a block under the
   * segment's own header (photos, name, price). "edit" is the advisor's
   * drawer: the segment's whole panel plus the advisor's blocks.
   */
  mode: "edit" | "read";
  /**
   * Edit mode: a segment without photos opens on a placeholder picture. Off,
   * it starts at its title. A flight always opens on its cover.
   */
  photoPlaceholder?: boolean;
  /**
   * Edit mode: restaurants and transfers map their places too, as the
   * traveler's trip does. The portal's advisors type these segments by hand,
   * so its drawer keeps their addresses alone.
   */
  placeMaps?: boolean;
  segment: SegmentDetailSegment;
}

/**
 * THE itinerary segment detail — the advisor's drawer, the traveler's trip
 * and the public itinerary read a segment through this, one view per type.
 * Types not moved here yet render the host's own view (`fallback`).
 */
export default function ItinerarySegmentDetail({
  advisor,
  airportLookup,
  commissionLabel = "Estimated gross commission",
  fallback,
  flightDay,
  locationMap,
  mapboxToken,
  mode,
  photoPlaceholder = true,
  placeMaps = false,
  segment,
}: Props) {
  // The types whose view is the same block in both modes: read shows it
  // under the trip's segment header, edit wraps it in the advisor's panel.
  const block = segmentBlock(
    segment,
    mode === "edit" && placeMaps ? placeMap(segment, mapboxToken) : null
  );

  if (block) {
    return mode === "edit" ? (
      <SegmentPanel
        advisor={advisor}
        placeholder={photoPlaceholder}
        segment={segment}
      >
        {block}
      </SegmentPanel>
    ) : (
      block
    );
  }

  switch (segment.type) {
    case "activity": {
      return mode === "edit" ? (
        <ActivityDetail
          activity={segment as SegmentDetailActivity}
          booking={advisor?.booking}
          editor={advisor?.editor}
          insights={advisor?.insights}
          mapboxToken={mapboxToken}
          photoPlaceholder={photoPlaceholder}
        />
      ) : (
        <ActivityDetail
          activity={segment as SegmentDetailActivity}
          layout="modules"
          locationMap={locationMap}
          mapboxToken={mapboxToken}
        />
      );
    }

    case "flight": {
      return mode === "edit" ? (
        <FlightPanel
          advisor={advisor}
          airportLookup={airportLookup}
          commissionLabel={commissionLabel}
          mapboxToken={mapboxToken}
          segment={segment as SegmentDetailFlight}
        />
      ) : (
        <FlightItineraryModule
          day={flightDay}
          segment={segment as SegmentDetailFlight}
        />
      );
    }

    case "car_rental": {
      return mode === "edit" ? (
        <CarRentalPanel
          advisor={advisor}
          mapboxToken={mapboxToken}
          placeholder={photoPlaceholder}
          segment={segment as SegmentDetailCarRental}
        />
      ) : (
        <CarRental
          locationMap={locationMap}
          segment={segment as SegmentDetailCarRental}
        />
      );
    }

    case "lodging": {
      return (
        <LodgingItinerary
          advisor={advisor}
          commissionLabel={commissionLabel}
          locationMap={locationMap}
          mapboxToken={mapboxToken}
          mode={mode}
          placeholder={photoPlaceholder}
          segment={segment as SegmentDetailLodging}
        />
      );
    }

    default: {
      return fallback ?? null;
    }
  }
}

const segmentBlock = (
  segment: SegmentDetailSegment,
  locationMap: ReactNode
) => {
  switch (segment.type) {
    case "cruise": {
      return <Cruise segment={segment as SegmentDetailCruise} />;
    }

    case "custom": {
      return <Custom segment={segment as SegmentDetailCustom} />;
    }

    case "restaurant": {
      return (
        <Restaurant
          locationMap={locationMap}
          segment={segment as SegmentDetailRestaurant}
        />
      );
    }

    case "transportation": {
      return (
        <Transportation
          locationMap={locationMap}
          segment={segment as SegmentDetailTransportation}
        />
      );
    }

    default: {
      return null;
    }
  }
};

/**
 * A restaurant's place, or a transfer's two ends, on the shared segment map;
 * nothing when none of them carries coordinates — the address stays.
 */
const placeMap = (
  segment: SegmentDetailSegment,
  mapboxToken: string
): ReactNode => {
  if (segment.type === "restaurant") {
    const { location } = segment as SegmentDetailRestaurant;
    const points = [{ ...location, label: "" }];

    return mappablePoints(points).length > 0 ? (
      <SegmentPointsMap
        addressLabel={formatLocation(location)}
        icon="cutlery"
        points={points}
        tone="restaurant"
        token={mapboxToken}
      />
    ) : null;
  }

  if (segment.type === "transportation") {
    const { arrivalLocation, departureLocation } =
      segment as SegmentDetailTransportation;

    const points = [
      { ...departureLocation, label: "From" },
      { ...arrivalLocation, label: "To" },
    ];

    return mappablePoints(points).length > 0 ? (
      <SegmentPointsMap
        addressLabel={formatLocation(departureLocation)}
        icon="bus"
        points={points}
        tone="transportation"
        token={mapboxToken}
      />
    ) : null;
  }

  return null;
};
