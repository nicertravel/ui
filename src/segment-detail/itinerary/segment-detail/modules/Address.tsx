import styled from "styled-components";

import type { SegmentDetailLocation as Location } from "../../../types";

export default function Address({ location }: { location?: Location | null }) {
  if (!(location && location.latitude && location.longitude)) {
    return null;
  }

  const googleMapsURL = `https://www.google.com/maps?q=${location?.latitude},${location?.longitude}`;

  // Render
  return (
    <Styles className="t-xxs" href={googleMapsURL} target="_blank">
      {location.fullAddress || location.address || location.name}
    </Styles>
  );
}

// Styles
const Styles = styled.a`
  border-bottom: 1px solid var(--highlight);
  display: inline-block;
  align-self: flex-start;
`;
