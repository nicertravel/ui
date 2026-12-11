import { useContext, useMemo } from "react";
import { Layer, Source } from "react-map-gl/mapbox";

import { ThemeContext } from "../kit";

export interface RoutePlace {
  latitude: number;
  longitude: number;
}

export interface RouteLeg {
  from: RoutePlace;
  /** The leg's place in the flying order, when the host numbers them. */
  number?: number;
  /** The leg the reader opened: drawn solid over the others, which fade. */
  selected?: boolean;
  to: RoutePlace;
}

interface AirportPoint {
  latitude?: number | string | null;
  longitude?: number | string | null;
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

const toPlace = (point?: AirportPoint | null): RoutePlace | null => {
  const latitude =
    typeof point?.latitude === "string"
      ? Number.parseFloat(point.latitude)
      : point?.latitude;

  const longitude =
    typeof point?.longitude === "string"
      ? Number.parseFloat(point.longitude)
      : point?.longitude;

  // (0, 0) is the flight mapper's "coordinates unknown" sentinel.
  return typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    !(latitude === 0 && longitude === 0)
    ? { latitude, longitude }
    : null;
};

/**
 * Legs from airports listed the way flight maps list them: origin,
 * destination, origin, destination. A leg with an unknown end is dropped,
 * never paired with the next leg's airport.
 */
export const legsFromPairs = (airports: AirportPoint[]): RouteLeg[] =>
  airports.flatMap((airport, index) => {
    if (index % 2 === 1) {
      return [];
    }

    const from = toPlace(airport);
    const to = toPlace(airports[index + 1]);

    return from && to ? [{ from, to }] : [];
  });

/**
 * The great circle between two places as [longitude, latitude] steps: the way
 * a plane flies, which a Mercator map draws as an arc. Longitudes run past
 * ±180 so a Pacific crossing stays one line instead of wrapping the world.
 */
export const greatCircle = (
  from: RoutePlace,
  to: RoutePlace,
  steps = 64
): [number, number][] => {
  const latitude1 = toRadians(from.latitude);
  const longitude1 = toRadians(from.longitude);
  const latitude2 = toRadians(to.latitude);
  const longitude2 = toRadians(to.longitude);

  const distance =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((latitude2 - latitude1) / 2) ** 2 +
          Math.cos(latitude1) *
            Math.cos(latitude2) *
            Math.sin((longitude2 - longitude1) / 2) ** 2
      )
    );

  if (distance < 1e-9) {
    return [
      [from.longitude, from.latitude],
      [to.longitude, to.latitude],
    ];
  }

  const points: [number, number][] = [];
  let previous: number | null = null;

  for (let step = 0; step <= steps; step += 1) {
    const fraction = step / steps;
    const a = Math.sin((1 - fraction) * distance) / Math.sin(distance);
    const b = Math.sin(fraction * distance) / Math.sin(distance);

    const x =
      a * Math.cos(latitude1) * Math.cos(longitude1) +
      b * Math.cos(latitude2) * Math.cos(longitude2);

    const y =
      a * Math.cos(latitude1) * Math.sin(longitude1) +
      b * Math.cos(latitude2) * Math.sin(longitude2);

    const z = a * Math.sin(latitude1) + b * Math.sin(latitude2);

    let longitude = toDegrees(Math.atan2(y, x));

    if (previous !== null) {
      while (longitude - previous > 180) {
        longitude -= 360;
      }

      while (longitude - previous < -180) {
        longitude += 360;
      }
    }

    previous = longitude;
    points.push([longitude, toDegrees(Math.atan2(z, Math.hypot(x, y)))]);
  }

  return points;
};

/**
 * Where a leg's number sits: two fifths along its arc, nearer the airport it
 * leaves — so the number also reads as the leg's direction, and a return
 * that retraces its outbound arc doesn't print on top of it.
 */
export const legLabelPoint = (leg: RouteLeg): RoutePlace => {
  const [longitude, latitude] = greatCircle(leg.from, leg.to, 10)[4] ?? [
    leg.from.longitude,
    leg.from.latitude,
  ];

  return {
    latitude,
    // The arc may run past ±180 to stay one line; a marker wants a longitude.
    longitude: ((((longitude + 180) % 360) + 360) % 360) - 180,
  };
};

/** One airport, wherever it shows up: a round trip names its origin twice. */
export const samePlace = (a: RoutePlace, b: RoutePlace): boolean =>
  Math.abs(a.latitude - b.latitude) < 0.0005 &&
  Math.abs(a.longitude - b.longitude) < 0.0005;

/**
 * The legs that leave from a place, in flying order — the numbers its pin
 * wears. A leg the host didn't number takes its position.
 */
export const legsLeaving = (
  legs: readonly RouteLeg[],
  place: RoutePlace
): { number: number; selected: boolean }[] =>
  legs.flatMap((leg, index) =>
    samePlace(leg.from, place)
      ? [{ number: leg.number ?? index + 1, selected: leg.selected === true }]
      : []
  );

/** How far a leg bows from its straight line, as a share of its length. */
const BOW = 0.18;

/**
 * A leg flown both ways (a round trip) bows to the right of its own
 * direction, so the way out and the way back draw as two arcs side by side
 * instead of one line on top of the other.
 */
const bowRight = (points: [number, number][]): [number, number][] => {
  const [startLongitude, startLatitude] = points[0] ?? [0, 0];
  const [endLongitude, endLatitude] = points.at(-1) ?? [0, 0];
  const across = endLongitude - startLongitude;
  const up = endLatitude - startLatitude;

  return points.map(([longitude, latitude], index) => {
    const bow = Math.sin((Math.PI * index) / (points.length - 1)) * BOW;

    return [longitude + up * bow, latitude - across * bow];
  });
};

const routeFeatures = (legs: RouteLeg[]) => ({
  features: legs.map((leg) => ({
    geometry: {
      coordinates: legs.some(
        (other) =>
          other !== leg &&
          samePlace(other.from, leg.to) &&
          samePlace(other.to, leg.from)
      )
        ? bowRight(greatCircle(leg.from, leg.to))
        : greatCircle(leg.from, leg.to),
      type: "LineString" as const,
    },
    properties: { selected: leg.selected === true },
    type: "Feature" as const,
  })),
  type: "FeatureCollection" as const,
});

/** A theme token's current value: map paint takes colours, not CSS vars. */
const readToken = (name: string, fallback: string): string => {
  if (typeof document === "undefined") {
    return fallback;
  }

  const value = getComputedStyle(document.body).getPropertyValue(name).trim();

  return value || fallback;
};

/**
 * The flight's path on a map: a dashed arc per leg, in the flight colour,
 * drawn under the airport pins. A connection shows as two arcs meeting at the
 * stopover; a round trip's return retraces its outbound arc. A selected leg
 * is drawn solid and the rest fade, so the flight the reader opened stands
 * out among the trip's others. Render it inside a NicerMap.
 */
export function FlightRouteLayer({ legs }: { legs: RouteLeg[] }) {
  const [theme] = useContext(ThemeContext);

  // The token's value changes with the theme, so the theme keys the read.
  const color = useMemo(
    () => readToken("--flightDark", theme === "dark" ? "#B8E5CF" : "#104028"),
    [theme]
  );

  // Keyed on the legs' content: hosts rebuild the array on every render.
  const key = JSON.stringify(legs);
  const data = useMemo(() => routeFeatures(JSON.parse(key)), [key]);

  if (legs.length === 0) {
    return null;
  }

  const hasSelection = legs.some((leg) => leg.selected === true);

  return (
    <Source data={data} id="flight-route" type="geojson">
      <Layer
        filter={["!=", ["get", "selected"], true]}
        id="flight-route-line"
        layout={{ "line-cap": "round", "line-join": "round" }}
        paint={{
          "line-color": color,
          "line-dasharray": [2, 2],
          "line-opacity": hasSelection ? 0.45 : 1,
          "line-width": 2,
        }}
        type="line"
      />
      <Layer
        filter={["==", ["get", "selected"], true]}
        id="flight-route-selected"
        layout={{ "line-cap": "round", "line-join": "round" }}
        paint={{ "line-color": color, "line-width": 3 }}
        type="line"
      />
    </Source>
  );
}
