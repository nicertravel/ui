import { Fragment, useEffect, useRef } from "react";
import { Marker } from "react-map-gl/mapbox";
import type { MapRef } from "react-map-gl/mapbox";
import styled from "styled-components";

import { Icon } from "../kit";
import { FlightRouteLayer, legsFromPairs, legsLeaving } from "./FlightRoute";
import NicerMap from "./NicerMap";

export interface RouteEndPoint {
  latitude?: number | string | null;
  longitude?: number | string | null;
  name?: string | null;
}

export interface SegmentMapPoint extends RouteEndPoint {
  label?: string | null;
}

interface PointsProps {
  /**
   * The address printed on the maps link — booking's segment maps show the
   * place's own address there, and "Open in maps" is only the fallback.
   */
  addressLabel?: string | null;
  /**
   * The points are a flight's airports, origin and destination per leg: draw
   * the path between each pair.
   */
  flightRoute?: boolean;
  /** The pin's glyph — car for rentals, bed for stays, plane for airports. */
  icon: string;
  points: SegmentMapPoint[];
  /** The segment palette the pins wear (`--{tone}Dark`). */
  tone?:
    | "activity"
    | "car_rental"
    | "flight"
    | "lodging"
    | "restaurant"
    | "transportation";
  token: string;
}

interface Props {
  addressLabel?: string | null;
  dropoff?: RouteEndPoint | null;
  pickup?: RouteEndPoint | null;
  token: string;
}

const toNumber = (value?: number | string | null): number | undefined => {
  const parsed = typeof value === "string" ? Number.parseFloat(value) : value;

  return typeof parsed === "number" && Number.isFinite(parsed)
    ? parsed
    : undefined;
};

/** Same spot twice (round-trip rentals) needs one pin, not two stacked. */
const samePlace = (
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): boolean =>
  Math.abs(a.latitude - b.latitude) < 0.0005 &&
  Math.abs(a.longitude - b.longitude) < 0.0005;

/** One pin: close enough to read the streets around it. */
const SINGLE_POINT_ZOOM = 13;

/**
 * Room around the pins when the map frames several: their labels hang
 * below them, and the map's tools stand along its right edge.
 */
const FIT_PADDING = { bottom: 44, left: 40, right: 64, top: 36 };

/** The box every point sits in, `[[west, south], [east, north]]`. */
const boundsOf = (
  points: { latitude: number; longitude: number }[]
): [[number, number], [number, number]] => [
  [
    Math.min(...points.map((point) => point.longitude)),
    Math.min(...points.map((point) => point.latitude)),
  ],
  [
    Math.max(...points.map((point) => point.longitude)),
    Math.max(...points.map((point) => point.latitude)),
  ],
];

/**
 * A pick-up/drop-off pair on the shared map — the address line alone asked
 * you to picture a city you've never been to.
 *
 * One component for every app (booking's search details, the portal's
 * itinerary reads): labelled pins on the same NicerMap the trip map is built
 * on, the tools that make sense at this size (zoom, satellite, full screen),
 * and the two links Mapbox can't provide itself — the address on Google Maps
 * and street-level imagery. Renders nothing when neither end has
 * coordinates, so hosts mount it unconditionally.
 */
/**
 * The points a map would pin — hosts that title a section around the map use
 * it to skip the heading when nothing would render under it.
 */
export const mappablePoints = (points: SegmentMapPoint[]) =>
  points.flatMap((point) => {
    const latitude = toNumber(point?.latitude);
    const longitude = toNumber(point?.longitude);

    // (0, 0) is the mappers' "coordinates unknown" sentinel — a pin there
    // floats in the Gulf of Guinea, not at a rental counter.
    return latitude != null &&
      longitude != null &&
      !(latitude === 0 && longitude === 0)
      ? [{ label: point.label ?? "", latitude, longitude }]
      : [];
  });

export function SegmentPointsMap({
  addressLabel,
  flightRoute = false,
  icon,
  points,
  tone = "car_rental",
  token,
}: PointsProps) {
  const mapRef = useRef<MapRef | null>(null);
  const allPoints = mappablePoints(points);

  const shownPoints = allPoints.filter(
    (point, index) =>
      allPoints.findIndex((other) => samePlace(other, point)) === index
  );

  const latitude =
    shownPoints.reduce((total, point) => total + point.latitude, 0) /
    Math.max(shownPoints.length, 1);

  const longitude =
    shownPoints.reduce((total, point) => total + point.longitude, 0) /
    Math.max(shownPoints.length, 1);

  const hasRoute = shownPoints.length > 1;
  const bounds = hasRoute ? boundsOf(shownPoints) : null;
  // The flight's legs in flying order: the airports arrive origin,
  // destination per leg, outbound first.
  const flightLegs = flightRoute ? legsFromPairs(points) : [];

  // A point that arrives once the map is drawn — an airport resolved after
  // the first frame — frames the map again instead of landing off its edge.
  const places = shownPoints
    .map((point) => `${point.latitude},${point.longitude}`)
    .join("|");

  const framed = useRef(places);
  useEffect(() => {
    const map = mapRef.current;

    if (framed.current === places || !map) {
      return;
    }

    framed.current = places;

    if (bounds) {
      map.fitBounds(bounds, {
        duration: 0,
        maxZoom: 14,
        padding: FIT_PADDING,
      });
    } else if (shownPoints.length === 1) {
      map.jumpTo({ center: [longitude, latitude], zoom: SINGLE_POINT_ZOOM });
    }
    // The places are the input; the rest is derived from them.
  }, [places]);

  if (shownPoints.length === 0) {
    return null;
  }

  return (
    <Styles>
      <div className="canvas">
        <PreviewMap
          className="compact"
          initialBounds={bounds ? { bounds, padding: FIT_PADDING } : undefined}
          initialLatitude={latitude}
          initialLongitude={longitude}
          initialZoom={SINGLE_POINT_ZOOM}
          mapRef={mapRef}
          token={token}
          tools={{ fullscreen: true, satellite: true, zoom: true }}
        >
          {flightRoute ? <FlightRouteLayer legs={flightLegs} /> : null}

          {shownPoints.map((point) => (
            <Marker
              key={`${point.label}-${point.latitude}-${point.longitude}`}
              latitude={point.latitude}
              longitude={point.longitude}
            >
              <span className="pin-wrap">
                <span
                  className="pin"
                  style={{ background: `var(--${tone}Dark)` }}
                >
                  <Icon name={icon} size={12} />
                </span>

                {/* Which flights leave from here, in flying order: on the
                    pin they leave from, so the order also reads as where
                    each one starts. */}
                {flightLegs.length > 1 &&
                legsLeaving(flightLegs, point).length > 0 ? (
                  <span
                    aria-label={`Flight ${legsLeaving(flightLegs, point)
                      .map((leg) => leg.number)
                      .join(" and ")} leaves here`}
                    className={`leg-order t-xxxs ${tone}`}
                    role="img"
                  >
                    {legsLeaving(flightLegs, point)
                      .map((leg) => leg.number)
                      .join(" · ")}
                  </span>
                ) : null}

                {hasRoute ? (
                  <span className="pin-label t-xxxs">{point.label}</span>
                ) : null}
              </span>
            </Marker>
          ))}
        </PreviewMap>
      </div>

      {flightRoute && shownPoints.length > 1 ? (
        // A flight's every airport, in flying order, each a tap to open in
        // maps — the address of the first alone left the others unfound.
        // No street view: a terminal's kerb helps no one find it.
        // An em dash between them: a route, read in flying order.
        <div className="links airports">
          {shownPoints.map((point, index) => (
            <Fragment
              key={`${point.label}-${point.latitude}-${point.longitude}`}
            >
              {index > 0 ? (
                <span aria-hidden="true" className="t-xxs separator">
                  —
                </span>
              ) : null}
              <a
                aria-label={`Open ${point.label} in maps`}
                className="t-xxs address"
                href={`https://www.google.com/maps?q=${point.latitude},${point.longitude}`}
                rel="noopener"
                target="_blank"
              >
                <Icon name="location" size={14} />
                <span>{point.label}</span>
              </a>
            </Fragment>
          ))}
        </div>
      ) : (
        <div className="links">
          <a
            className="t-xxs address"
            href={`https://www.google.com/maps?q=${shownPoints[0].latitude},${shownPoints[0].longitude}`}
            rel="noopener"
            target="_blank"
          >
            <Icon name="location" size={14} />
            <span>{addressLabel || "Open in maps"}</span>
          </a>

          {/* Mapbox has no street-level imagery of its own — this hands the
              coordinates to the one service that does. */}
          <a
            className="t-xxs street"
            href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${shownPoints[0].latitude},${shownPoints[0].longitude}`}
            rel="noopener"
            target="_blank"
          >
            <Icon name="walking" size={14} />
            <span>Street view</span>
          </a>
        </div>
      )}
    </Styles>
  );
}

/**
 * The rental's two ends — the original shape of this map, now one flavour
 * of the general points map every segment type shares.
 */
export default function RouteEndsMap({
  addressLabel,
  dropoff,
  pickup,
  token,
}: Props) {
  return (
    <SegmentPointsMap
      addressLabel={addressLabel}
      icon="car"
      points={[
        { ...pickup, label: "Pick up" },
        { ...dropoff, label: "Drop off" },
      ]}
      token={token}
    />
  );
}

// Styles
/* Full screen from inside a detail drawer has to clear the drawer itself
   (the shells sit at z-1000) — at the shared default it opened behind it. */
const PreviewMap = styled(NicerMap)`
  /* The host's frame decides the corners: the map's own 16px inside a
     12px box left a sliver of background rounding past the border. */
  &:not(.expanded) {
    border-radius: inherit;
  }

  &.expanded {
    z-index: 1060;
  }

  /* The marker's styles live HERE, not on the wrapper below: full screen
     portals this element to the body, away from any parent's CSS. */
  .pin {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 8px 16px 0 rgba(0, 0, 0, 0.2);
    background: var(--car_rentalDark);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--bgPrimary);
  }

  .pin-wrap {
    position: relative;
    display: flex;
    justify-content: center;
  }

  /* Which end is which, when the two are far enough apart to matter. */
  .pin-label {
    position: absolute;
    top: 30px;
    left: 50%;
    transform: translateX(-50%);
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--bgPrimary);
    color: var(--highlight);
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }

  /* The flights leaving an airport, in flying order, on its pin's corner. */
  .leg-order {
    position: absolute;
    top: -6px;
    left: calc(50% + 6px);
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 8px;
    border: 1.5px solid var(--highlight);
    background: var(--bgPrimary);
    color: var(--highlight);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    /* The segment's colour, as its pins wear it. */
    &.flight {
      border-color: var(--flightDark);
      color: var(--flightDark);
    }

    &.lodging {
      border-color: var(--lodgingDark);
      color: var(--lodgingDark);
    }

    &.car_rental {
      border-color: var(--car_rentalDark);
      color: var(--car_rentalDark);
    }

    &.activity {
      border-color: var(--activityDark);
      color: var(--activityDark);
    }

    &.restaurant {
      border-color: var(--restaurantDark);
      color: var(--restaurantDark);
    }

    &.transportation {
      border-color: var(--transportationDark);
      color: var(--transportationDark);
    }
  }

  /* Room to breathe once it owns the screen. */
  &.expanded .pin {
    width: 40px;
    height: 40px;
  }

  &.expanded .leg-order {
    top: -4px;
    left: calc(50% + 3px);
    min-width: 20px;
    height: 20px;
    border-radius: 10px;
  }
`;

const Styles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;

  .canvas {
    height: 200px;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--borderSoft);
  }

  /* Address left, street view right — the two ends of the row, exactly as
     booking's segment maps lay them out. */
  .links {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .address {
    flex: 1;
    min-width: 0;
  }

  /* A flight's airports side by side, each only as wide as its code. */
  .airports {
    justify-content: flex-start;
    gap: 8px 12px;

    .address {
      flex: none;
    }

    .separator {
      color: var(--textSoft);
    }
  }

  .street {
    flex-shrink: 0;
  }

  .address,
  .street {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--textNormal);

    span {
      text-decoration: underline;
      text-underline-offset: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
`;
