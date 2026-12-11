import type { ReactNode } from "react";
import styled from "styled-components";

import type { SegmentDetailTransportation } from "../../../types";
import Appointment from "../modules/Appointment";

export default function Transportation({
  locationMap,
  segment,
}: {
  /** Both ends on a map, under the route. */
  locationMap?: ReactNode;
  segment: SegmentDetailTransportation;
}) {
  return (
    <Styles className="segment-modules">
      <div className="route">
        <div className="origin">
          <figure />

          <Appointment
            date={segment.startDateTime}
            location={segment.departureLocation}
          />
        </div>

        <div className="destination">
          <figure />

          <Appointment
            date={segment.endDateTime || ""}
            location={segment.arrivalLocation}
          />
        </div>
      </div>

      {locationMap ? (
        <div className="direction">
          <h3 className="t-s">How to get there</h3>
          {locationMap}
        </div>
      ) : null}
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  /* No banner photo pushes this module down, so without the padding the
     first block sat glued to the segment's coloured header band. */
  padding-top: 24px;

  .route {
    > div {
      display: flex;
      gap: 8px;

      figure {
        width: 12px;
        flex-shrink: 0;
        position: relative;
        display: flex;
        justify-content: center;

        &::before {
          content: "";
          width: 1px;
          background: var(--brandBg);
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }

        &::after {
          content: "";
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }
      }
    }

    .origin {
      figure {
        &::before {
          top: 12px;
          bottom: 0;
        }

        &::after {
          background: var(--brandBg);
          top: 8px;
        }
      }

      > div {
        padding-bottom: 32px;
      }
    }

    .destination {
      figure {
        height: 24px;

        &::before {
          top: 0;
          bottom: 12px;
        }

        &::after {
          border: 1px solid var(--highlight);
          background: var(--bgPrimary);
          bottom: 8px;
        }
      }
    }
  }
`;
