import dayjs from "dayjs";
import { Fragment } from "react";
import styled from "styled-components";

import PriceSnapshotLines from "../../commerce/PriceSnapshotLines";
import FlightFareSection from "../../flights/flight-detail/FlightFareSection";
import TaxesInfo from "../../flights/flight-detail/TaxesInfo";
import FlightJourney from "../../flights/journey/FlightJourney";
import {
  flightTypeLabel,
  slicesFromItinerary,
} from "../../flights/journey/journey";
import { formatMinor } from "../../kit";
import { SegmentPointsMap } from "../../map/RouteEndsMap";
import { useAirportCoordinates } from "../../map/use-airport-coordinates";
import type { AirportLookup } from "../../map/use-airport-coordinates";
import type {
  SegmentDetailFlight,
  SegmentDetailTripFlightLeg as FlightItinerary,
} from "../../types";
import type { AdvisorBlocks } from "./ItinerarySegmentDetail";

const PASSENGER_LABELS = {
  ADULT: "Adult",
  CHILD: "Child",
  INFANT: "Infant",
} as const;

/** Without the host's airport search, only airports that carry a place pin. */
const NO_LOOKUP: AirportLookup = async () => null;

const routeLabel = (
  outbound: FlightItinerary[],
  inbound: FlightItinerary[]
): string =>
  [
    outbound[0]?.origin.iataCode ?? inbound[0]?.origin.iataCode,
    outbound.at(-1)?.destination.iataCode,
    inbound.at(-1)?.destination.iataCode,
  ]
    .filter(Boolean)
    .join(" → ");

/** (0, 0) is the mappers' "coordinates unknown" sentinel, not a place. */
const isPlaced = (airport: FlightItinerary["origin"]): boolean =>
  airport.latitude != null &&
  airport.longitude != null &&
  !(airport.latitude === 0 && airport.longitude === 0);

const Bull = () => <figure className="bull" />;

/**
 * A flight in the advisor's drawer: the cover, the flight's name with its
 * route, date, kind and terms, its cards, the fare it was quoted in and the
 * bags, the booking, a map of every airport it touches, the advisor's insights
 * and files, then the price. Flight is the one kind without photos: its cover
 * is the flight's own picture, drawn everywhere a flight opens.
 */
export default function FlightPanel({
  advisor,
  airportLookup,
  commissionLabel,
  mapboxToken,
  segment,
}: {
  advisor?: AdvisorBlocks;
  /** Resolves an airport the segment stored without coordinates. */
  airportLookup?: AirportLookup;
  /** The advisor's earning row in the summary. */
  commissionLabel: string;
  /** The host's public Mapbox token, for the segment's maps. */
  mapboxToken: string;
  segment: SegmentDetailFlight;
}) {
  const outbound = segment.outbound ?? [];
  const inbound = segment.inbound ?? [];
  const legs = [...outbound, ...inbound];

  // Flight offers store no airport coordinates (their schema has none), so
  // the reference service resolves each IATA code through the host.
  const mapAirports = legs.flatMap((leg) =>
    [leg.origin, leg.destination].filter(
      (airport): airport is NonNullable<typeof airport> => Boolean(airport)
    )
  );

  const resolvedAirports = useAirportCoordinates(
    airportLookup
      ? mapAirports.flatMap((airport) =>
          airport.iataCode && !isPlaced(airport) ? [airport.iataCode] : []
        )
      : [],
    airportLookup ?? NO_LOOKUP
  );

  const mapPoints = mapAirports.map((airport) => {
    const resolved = airport.iataCode
      ? resolvedAirports[airport.iataCode]
      : undefined;

    return {
      label: airport.iataCode ?? airport.name ?? "",
      latitude: isPlaced(airport) ? airport.latitude : resolved?.latitude,
      longitude: isPlaced(airport) ? airport.longitude : resolved?.longitude,
    };
  });

  const route = routeLabel(outbound, inbound);
  const title = segment.title || route || "Flight";
  const travelers = segment.countTravelers ?? 1;
  const departingAt = outbound[0]?.departingAt ?? inbound[0]?.departingAt;
  const price = segment.price;
  const currency = segment.currency ?? "USD";
  // Everything below is the quoted product, projected onto the segment from
  // the booking selection. Manual flights carry none of it and the rows stay
  // hidden rather than faking a breakdown.
  const passengers = segment.passengers ?? [];
  const earning = segment.commercialSnapshot?.expectedAdvisorEarning ?? null;

  const cancellation = segment.policies?.find(
    (policy) => policy.kind === "CANCELLATION"
  );

  const refundable = cancellation?.allowed ?? null;

  const meta = [
    route && route !== title ? route : null,
    departingAt ? dayjs(departingAt).format("MMM D, YYYY") : null,
    // The segment's own answer first: inferring from `inbound` mislabels a
    // multi-city itinerary, which the writer flattens into `outbound`.
    flightTypeLabel(
      segment.flightType || (inbound.length > 0 ? "round-trip" : "one-way")
    ),
    travelers > 1 ? `${travelers} travelers` : null,
    typeof refundable === "boolean"
      ? refundable
        ? "Refundable"
        : "Non-refundable"
      : null,
    segment.ticketingDeadline
      ? `Ticket by ${dayjs(segment.ticketingDeadline).format("MMM D, YYYY")}`
      : null,
  ].filter((part): part is string => Boolean(part));

  return (
    <Styles>
      <figure id="cover" />

      <div id="detail">
        <div id="heading">
          <h1 className="t-m">{title}</h1>

          {meta.length > 0 ? (
            <div className="meta t-xs">
              {meta.map((part, index) => (
                <Fragment key={part}>
                  {index > 0 ? <Bull /> : null}
                  <p>{part}</p>
                </Fragment>
              ))}
            </div>
          ) : null}
        </div>

        <FlightJourney
          slices={slicesFromItinerary(outbound, inbound, segment.flightType)}
        />
      </div>

      <div className="detail-footer">
        <FlightFareSection segment={segment} />

        {/* PNR and tickets as chips, then each traveler with the ticket
            issued to them. After the product, as on the lodging and car
            panels. */}
        {advisor?.booking}

        {/* Same name on every segment detail, and in the place the lodging
            and car panels give it. Every airport the trip touches. */}
        <section id="how-to-get-there">
          <h2 className="t-s">How to get there</h2>

          <SegmentPointsMap
            addressLabel={
              mapAirports[0]?.fullAddress ??
              mapAirports[0]?.address ??
              mapAirports[0]?.name
            }
            flightRoute
            icon="plane"
            points={mapPoints}
            tone="flight"
            token={mapboxToken}
          />
        </section>

        {advisor?.insights}

        {typeof price === "number" ? (
          <div id="summary">
            <h2 className="t-s">Summary</h2>
            <ul>
              {passengers.map((group) => (
                <li className="item" key={group.type}>
                  <p className="t-xs">
                    {`${group.count} ${PASSENGER_LABELS[group.type]}${group.count === 1 ? "" : "s"}`}
                  </p>
                  <p className="t-xs">
                    {group.totalMinor === null
                      ? ""
                      : formatMinor(group.totalMinor, currency)}
                  </p>
                </li>
              ))}
              <PriceSnapshotLines
                snapshot={segment.priceSnapshot}
                taxesInfo={(feesListed) => (
                  <TaxesInfo feesListed={feesListed} />
                )}
              />
              <li className={earning ? "item" : undefined}>
                <p className="t-s">Total</p>
                <p className="t-s">{formatMinor(price, currency)}</p>
              </li>
              {earning ? (
                <li id="commission">
                  <p className="t-xs">{commissionLabel}</p>
                  <p className="t-xs">
                    {formatMinor(earning.amountMinor, earning.currency)}
                  </p>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </Styles>
  );
}

const Styles = styled.div`
  overflow: hidden;

  #cover {
    height: 240px;
    background-image: url(/images/itinerary-builder/flights/cover-light.png);
    background-size: cover;
  }

  body.dark & {
    #cover {
      background-image: url(/images/itinerary-builder/flights/cover-dark.png);
    }

    .path {
      background-image: url(/images/itinerary-builder/flights/path-white.svg);
    }
  }

  #detail {
    padding: 40px 40px 40px;
    display: flex;
    flex-direction: column;
    gap: 48px;

    h2 {
      margin-bottom: 16px;
    }
  }

  #heading {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      color: var(--textNormal);
    }
  }

  .bull {
    width: 2px;
    height: 2px;
    border-radius: 50%;
    background: var(--highlight);
  }

  #how-to-get-there {
    display: flex;
    flex-direction: column;
    gap: 16px;

    h2 {
      margin: 0;
    }
  }

  .detail-footer {
    padding: 0 40px 40px;
    display: flex;
    flex-direction: column;
    gap: 48px;

    #summary {
      h2 {
        margin-bottom: 16px;
      }

      ul {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 16px;

        li {
          display: flex;
          justify-content: space-between;

          &.item {
            border-bottom: 1px solid var(--borderSoft);
            padding-bottom: 16px;
          }
        }

        #commission {
          color: var(--textWarning);
        }
      }
    }
  }

  /* A phone gets the lodging and car panels' 24px gutters. */
  @media (max-width: 640px) {
    #detail {
      padding: 32px 24px 40px;
    }

    .detail-footer {
      padding-inline: 24px;
    }
  }
`;
