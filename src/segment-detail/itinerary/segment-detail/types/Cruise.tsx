import styled from "styled-components";

import type {
  SegmentDetailCruise,
  SegmentDetailRoom as Room,
} from "../../../types";
import Address from "../modules/Address";
import Amenities from "../modules/Amenities";
import Rooms from "../modules/Rooms";
import StartEndDate from "../modules/StartEndDate";

export default function Cruise({ segment }: { segment: SegmentDetailCruise }) {
  // The cruise form saves the sailing as the segment's start and end.
  const departure = segment.departureDateTime ?? segment.startDateTime;
  const arrival = segment.arrivalDateTime ?? segment.endDateTime;

  return (
    <Styles className="segment-modules">
      <div className="stops">
        {segment.stop?.map((stop, i) => (
          <div key={i}>
            <figure />

            <Address location={stop} />
          </div>
        ))}
      </div>

      {segment.amenities?.length ? (
        <Amenities amenities={segment.amenities} label="Amenities" />
      ) : null}

      {segment.suites?.length ? (
        <Rooms label="Cabins" rooms={segment.suites as Room[]} />
      ) : null}

      {departure && arrival ? (
        <StartEndDate
          endDate={arrival}
          label="Departure / Return"
          startDate={departure}
        />
      ) : null}
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  /* No banner photo pushes this module down, so without the padding the
     first block sat glued to the segment's coloured header band. */
  padding-top: 24px;

  .stops {
    > div {
      display: flex;
      gap: 8px;

      figure {
        width: 12px;
        height: 36px;
        flex-shrink: 0;
        position: relative;

        &::before {
          content: "";
          width: 1px;
          background: var(--brandBg);
          position: absolute;
          top: 0;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
        }

        &::after {
          content: "";
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 1px solid var(--highlight);
          background: var(--bgPrimary);
          position: absolute;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
        }
      }

      &:first-child figure::before {
        top: 8px;
      }

      &:last-child figure {
        height: 24px;

        &::before {
          bottom: 8px;
        }
      }

      &:last-child,
      &:first-child {
        figure::after {
          background: var(--brandBg);
        }
      }
    }
  }
`;
