import dayjs from "dayjs";
import styled from "styled-components";

import FlightFareSection from "../../flights/flight-detail/FlightFareSection";
import FlightJourney from "../../flights/journey/FlightJourney";
import {
  flightTitle,
  slicesFromItinerary,
} from "../../flights/journey/journey";
import type { SegmentDetailFlight } from "../../types";

/**
 * A flight segment as a block of the traveler's trip: the search detail's
 * headline, its cards, the fare it was quoted in and the bags it includes.
 *
 * Given a `day`, it is the public page's view of that day: the headline and
 * only the legs leaving then — the fare and bags stay with the trip detail
 * rather than repeating under every day the flight touches.
 */
export default function FlightItineraryModule({
  day,
  segment,
}: {
  day?: string;
  segment: SegmentDetailFlight;
}) {
  const title = flightTitle(
    segment.flightType,
    segment.outbound?.at(-1)?.destination?.name ??
      segment.outbound?.at(-1)?.destination?.iataCode
  );

  return (
    <Styles>
      {title ? <h2 className="t-m flight-title">{title}</h2> : null}

      <FlightJourney
        slices={slicesFromItinerary(
          segment.outbound,
          segment.inbound,
          segment.flightType,
          day
            ? (leg) => dayjs(leg.departingAt).isSame(dayjs(day), "day")
            : undefined
        )}
      />

      {day ? null : <FlightFareSection segment={segment} />}
    </Styles>
  );
}

const Styles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;

  .flight-title {
    margin: 0;
  }

  /* Breathing room under the sheet's coloured header band — without it the
     first leg card sat glued to it. The drawer's own close button crowds the
     title on desktop, so it gets more. */
  padding-top: 24px;

  @media (max-width: 1023px) {
    padding-top: 12px;
  }
`;
