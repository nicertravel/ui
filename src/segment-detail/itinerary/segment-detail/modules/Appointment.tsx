import styled from "styled-components";

import { formatItineraryDate } from "../../../shared/utils";
import type { SegmentDetailLocation as Location } from "../../../types";
import Address from "./Address";

export default function Appointment({
  location,
  date,
}: {
  location?: Location | null;
  date?: string;
}) {
  return (
    <Styles>
      {location && <p className="t-xs">{location.name || location.address}</p>}

      {date && <p className="t-xs">{formatItineraryDate(date)}</p>}

      <Address location={location} />
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;
