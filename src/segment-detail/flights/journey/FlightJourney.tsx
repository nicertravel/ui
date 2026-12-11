import { Fragment } from "react";
import type { ReactNode } from "react";
import styled from "styled-components";

import { formatDateRange, formatTime, Icon } from "../../kit";
import AirlineLogo from "../../shared/components/AirlineLogo";
import CarrierName from "../../shared/components/CarrierName";
import ClippedText from "../../shared/components/ClippedText";
import { formatJourneyMinutes } from "./journey";
import type { JourneyLeg, JourneySlice } from "./journey";

const Bull = () => <figure className="bull" />;

const Leg = ({ leg }: { leg: JourneyLeg }) => (
  <div className="segment">
    <div className="top t-xs">
      <div>
        <AirlineLogo
          alt={leg.carrier.name ?? ""}
          size={16}
          src={leg.carrier.logo}
        />
        {leg.carrier.name ? <CarrierName name={leg.carrier.name} /> : null}
        {/* The last detail is the one that may trail off; hovering it then
            shows the whole value. */}
        {leg.details.map((detail, index) => (
          <Fragment key={detail}>
            <Bull />
            {index === leg.details.length - 1 ? (
              <ClippedText className="clip" text={detail} />
            ) : (
              <p>{detail}</p>
            )}
          </Fragment>
        ))}
      </div>
      {leg.date ? <p>{formatDateRange(leg.date)}</p> : null}
    </div>

    {/* A codeshare: the airline flying it, under the one selling it, on its
        own line so the details above never cut it off. */}
    {leg.operatedBy ? (
      <ClippedText className="operated t-xxs" text={leg.operatedBy} />
    ) : null}

    <div className="middle t-m">
      <p>{leg.departure.time ? formatTime(leg.departure.time) : "—"}</p>
      <div className="path" />
      <p>{leg.arrival.time ? formatTime(leg.arrival.time) : "—"}</p>
    </div>

    <div className="bottom t-xxs">
      <ClippedText text={leg.departure.airport} />
      {leg.durationMinutes === undefined ? (
        <p />
      ) : (
        <p>
          <Icon name="clock" size={12} />
          <span>{formatJourneyMinutes(leg.durationMinutes)}</span>
        </p>
      )}
      <ClippedText text={leg.arrival.airport} />
    </div>
  </div>
);

/**
 * THE flight card — search detail, booked orders, the advisor's itinerary and
 * the traveler's trip all draw a journey through this, from the shape the
 * adapters in `journey.ts` produce. One card per slice; the host spaces them.
 */
export default function FlightJourney({
  renderSliceAction,
  slices,
}: {
  /** At the end of a slice's header: what can be done with that flight. */
  renderSliceAction?: (index: number) => ReactNode;
  slices: JourneySlice[];
}) {
  return (
    <>
      {slices.map((slice, sliceIndex) => (
        <Card key={`${slice.label}-${sliceIndex.toString()}`}>
          <header className="t-xs">
            {slice.label}
            <div>
              {slice.durationMinutes === undefined ? null : (
                <>
                  <p>{formatJourneyMinutes(slice.durationMinutes)}</p>
                  <Bull />
                </>
              )}
              <p>{slice.stops}</p>
              {renderSliceAction?.(sliceIndex)}
            </div>
          </header>

          <div>
            {slice.legs.map((leg, index) => (
              // Blank manual legs share every field — the position keeps them apart.
              <Fragment
                key={`${index.toString()}-${leg.departure.airport}-${leg.date ?? ""}`}
              >
                <Leg leg={leg} />

                {leg.hiddenStops.map((stop) => (
                  <p className="stop t-xxs" key={stop}>
                    <span>{stop}</span>
                  </p>
                ))}

                {slice.connections[index] ? (
                  <p className="layover t-xxs">{slice.connections[index]}</p>
                ) : null}
              </Fragment>
            ))}
          </div>
        </Card>
      ))}
    </>
  );
}

const Card = styled.section`
  border-radius: 8px;
  border: 1px solid var(--borderSoft);

  .bull {
    width: 2px;
    height: 2px;
    border-radius: 50%;
    background: var(--highlight);
  }

  > header {
    border-bottom: 1px solid var(--borderSoft);
    padding: 16px 16px 8px;
    background: var(--bgSoft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    div {
      display: flex;
      align-items: center;
      gap: 8px;

      .ui-button {
        margin-left: 8px;
      }
    }
  }

  > div {
    padding-block: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;

    .segment {
      padding-inline: 16px;

      > div {
        display: flex;
      }

      /* One line: the airline, its number and the cabin hold their width,
         the last detail (an aircraft's long name) trails off, and the date
         keeps its place on the right. Wrapping broke the card into a column
         of half-words. */
      /* When a fare lists more than the line holds (class, seats, meals),
         the date drops under it, still on the right, instead of the
         details running over it. */
      .top {
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 12px;

        > div {
          flex: 1 1 auto;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 8px;

          > p,
          > span p {
            flex-shrink: 0;
            white-space: nowrap;
          }

          > .clip {
            flex-shrink: 1;
          }
        }

        > p {
          flex-shrink: 0;
          margin-left: auto;
          white-space: nowrap;
        }
      }

      .operated {
        margin-top: 2px;
        color: var(--textNormal);
      }

      .middle {
        align-items: center;

        p {
          flex: 1;
          white-space: nowrap;

          &:last-child {
            text-align: right;
          }
        }

        .path {
          width: 120px;
          min-width: 32px;
          height: 40px;
          flex-shrink: 1;
          background-image: url(/images/itinerary-builder/flights/path-black.svg);
          background-size: cover;

          body.dark & {
            background-image: url(/images/itinerary-builder/flights/path-white.svg);
          }
        }
      }

      .bottom {
        display: flex;

        > * {
          flex: 1;
          min-width: 0;
        }

        /* The duration, between the two airports. */
        > p {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          white-space: nowrap;
        }

        > :last-child {
          text-align: right;
        }
      }
    }

    .layover {
      border-block: 1px solid var(--borderSoft);
      padding-block: 4px;
      color: var(--textNormal);
      text-align: center;
    }

    .stop {
      border-top: 1px solid var(--borderSoft);
      padding-block: 4px;
      margin-bottom: -16px;
      color: var(--textNormal);
      text-align: center;
    }
  }

  /* A phone re-flows the airline cluster so tokens wrap whole (never one word
     per line), and the times keep their line beside a shorter path. */
  @media (max-width: 768px) {
    > div .segment {
      .top {
        gap: 12px;

        > div {
          flex-wrap: wrap;
          row-gap: 2px;
          min-width: 0;

          > p:first-of-type {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 100%;
          }
        }

        /* The date never breaks mid-line. */
        > p {
          white-space: nowrap;
          flex-shrink: 0;
        }
      }

      .middle {
        gap: 8px;

        .path {
          width: 80px;
          flex-shrink: 0;
        }
      }
    }
  }
`;
