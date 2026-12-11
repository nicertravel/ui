import type { ReactNode } from "react";
import styled from "styled-components";

import { formatItineraryDate } from "../../../shared/utils";
import type { SegmentDetailRestaurant } from "../../../types";
import Address from "../modules/Address";

export default function Restaurant({
  locationMap,
  segment,
}: {
  /** The place on a map, which carries its own address link. */
  locationMap?: ReactNode;
  segment: SegmentDetailRestaurant;
}) {
  return (
    <Styles className="segment-modules">
      <div className="booking">
        <h3 className="t-s">Booking</h3>

        <div>
          {segment.startDateTime ? (
            <p className="t-xs">{formatItineraryDate(segment.startDateTime)}</p>
          ) : null}

          {segment.countTravelers ? (
            <p className="t-xxs">
              {segment.countTravelers}{" "}
              {segment.countTravelers > 1 ? "people" : "person"}
            </p>
          ) : null}
        </div>
      </div>

      <div className="direction">
        <h3 className="t-s">How to get there</h3>
        {locationMap ?? <Address location={segment.location} />}
      </div>
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  .booking div :first-child {
    margin-bottom: 12px;
  }
`;
