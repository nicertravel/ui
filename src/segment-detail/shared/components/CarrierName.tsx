import styled from "styled-components";

import { carrierBrandName, shortCarrierName } from "../flight-utils";

/**
 * The airline's name at the width the screen affords: desktop reads the
 * short name ("LATAM Airlines Group"), a phone's flight row gets the brand
 * alone ("LATAM"). Both render and CSS picks — self-contained, so every
 * consumer of the flight components gets the right one with zero styling
 * of its own. display: contents keeps the visible <p> a direct item of the
 * host's flex row, exactly like the bare <p> it replaces.
 */
export default function CarrierName({ name }: { name?: string | null }) {
  return (
    <Styles>
      <p className="carrier-full">{shortCarrierName(name)}</p>
      <p className="carrier-brand">{carrierBrandName(name)}</p>
    </Styles>
  );
}

// Styles
const Styles = styled.span`
  display: contents;

  .carrier-brand {
    display: none;
  }

  @media (max-width: 768px) {
    .carrier-full {
      display: none;
    }

    .carrier-brand {
      display: block;
    }
  }
`;
