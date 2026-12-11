import styled from "styled-components";

import { Icon } from "../../../kit";
import { AMENITIES_MAP } from "../../../shared/AmenitiesMapper";

export default function Amenities({
  amenities,
  label,
}: {
  amenities: string[];
  /** Given, the block is titled like the segment's other sections. */
  label?: string;
}) {
  return (
    <Styles>
      {label ? <h3 className="t-s">{label}</h3> : null}

      {amenities.map((amenity, i) => (
        <div key={i}>
          <Icon name={AMENITIES_MAP?.[amenity]?.icon || "star"} size={16} />

          <p className="t-xxs">{AMENITIES_MAP?.[amenity]?.name || amenity}</p>
        </div>
      ))}
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  display: flex;
  row-gap: 12px;
  flex-wrap: wrap;

  h3 {
    width: 100%;
  }

  div {
    width: 50%;
    display: flex;
    align-items: center;
    gap: 8px;

    p {
      text-transform: capitalize;
    }
  }
`;
