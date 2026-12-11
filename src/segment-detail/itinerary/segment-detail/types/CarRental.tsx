import type { ReactNode } from "react";
import styled from "styled-components";

import { Icon } from "../../../kit";
import type { SegmentDetailCarRental } from "../../../types";
import Appointment from "../modules/Appointment";

export default function CarRental({
  locationMap,
  segment,
}: {
  /** Rendered under the two endpoints — see Modules. */
  locationMap?: ReactNode;
  segment: SegmentDetailCarRental;
}) {
  return (
    <Styles className="segment-modules">
      {segment.model ||
      segment.carType ||
      segment.engine ||
      segment.transmission ? (
        <div className="car">
          <figure>
            <img
              alt="Car rental placeholder"
              loading="lazy"
              src="/_images/car_placeholder.png"
            />
          </figure>

          <div>
            {segment.model ? <p className="t-s">{segment.model}</p> : null}

            <div className="specs t-xxs">
              {segment.transmission ? (
                <span>
                  <Icon name="car" size={16} />
                  {segment.transmission}
                </span>
              ) : null}

              {segment.engine ? (
                <span>
                  <Icon name="engine" size={16} />
                  {segment.engine}
                </span>
              ) : null}

              {segment.carType ? (
                <span>
                  <Icon name="car-seat" size={16} />
                  {segment.carType}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Two ends of the same rental: they read as a pair, side by side. */}
      <div className="endpoints">
        <div className="pick-up">
          <h3 className="t-s">Pick up</h3>

          <Appointment date={segment.startDateTime} location={segment.pickup} />
        </div>

        <div className="drop-off">
          <h3 className="t-s">Drop off</h3>

          <Appointment
            date={segment.endDateTime || ""}
            location={segment.dropoff}
          />
        </div>
      </div>

      {/* Where you collect it and where you leave it, mapped — the trip
            detail passes this in; the public page has no Mapbox on it. */}
      {locationMap}

      {segment.insurance && (
        <InsuranceBlock className="insurance">
          <h3 className="t-s">Insurance</h3>

          <div
            className="t-xxs"
            dangerouslySetInnerHTML={{ __html: segment.insurance }}
          />
        </InsuranceBlock>
      )}
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  /* No banner photo pushes this module down, so without the padding the
     first block sat glued to the segment's coloured header band. */
  padding-top: 24px;

  .endpoints {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;

    > div {
      flex: 1;
      min-width: 0;
    }

    /* An address is one line — it ellipsises rather than wrapping under the
       date and pushing the two columns out of step. */
    a {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  @media (max-width: 600px) {
    .endpoints {
      flex-direction: column;
      gap: 24px;
    }
  }

  .car {
    border-radius: 16px;
    padding: 8px 16px 8px 8px;
    background: var(--car_rentalLight);
    display: flex;
    gap: 12px;

    figure {
      width: 120px;
      height: 120px;
      border-radius: 8px;
      background: var(--bgPrimary);
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        width: 80px;
        height: 80px;
        object-fit: cover;
      }
    }

    > div {
      padding-block: 8px;

      > p:first-child {
        margin-bottom: 4px;
      }

      > p:nth-child(2) {
        color: var(--textNormal);
      }

      /* The search's spec row, with what an itinerary segment carries:
         transmission, engine and the car class. */
      .specs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;

        span {
          display: flex;
          align-items: center;
          gap: 6px;
          border-radius: 14px;
          padding: 6px 12px;
          background: var(--car_rentalDark);
          /* Dark ink on the pastel chip in dark mode, light ink on the deep
             one in light mode — the token flips, so this follows it. */
          color: var(--bgPrimary);
          text-transform: capitalize;
        }
      }
    }
  }
`;

const InsuranceBlock = styled.div`
  line-height: 1.6;

  div {
    font-size: 14px;
  }

  ol,
  ul {
    margin-left: 1rem;
    padding-left: 1rem;
  }

  li {
    margin-bottom: 0.25rem;
  }

  p {
    font-size: 14px;
  }

  p {
    margin: 0.5rem 0;
  }
`;
