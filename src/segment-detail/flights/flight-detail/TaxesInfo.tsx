import { useState } from "react";
import styled from "styled-components";

import { Dialog, Icon } from "../../kit";

/**
 * What a flight's taxes are. The provider reports them as one aggregated
 * amount — no per-charge table exists in the data — so the dialog explains
 * the number instead of pretending to itemize it.
 */
export const taxesExplanation = (feesListed: boolean): string =>
  `Government, airport and security charges the airline collects together with the fare. The provider reports them as one combined amount for the whole itinerary${feesListed ? "; supplier fees are listed separately." : "."}`;

/** The info icon beside a flight's "Taxes", as search's summary has it. */
export default function TaxesInfo({ feesListed }: { feesListed: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Styles
        aria-label="What the taxes include"
        onClick={() => setOpen(true)}
        type="button"
      >
        <Icon name="info" size={16} />
      </Styles>
      {open ? (
        <Dialog
          actions={[
            {
              hierarchy: "secondary",
              label: "Close",
              onClick: () => setOpen(false),
            },
          ]}
          setVisible={setOpen}
          title="Taxes"
        >
          <p className="t-xs">{taxesExplanation(feesListed)}</p>
        </Dialog>
      ) : null}
    </>
  );
}

const Styles = styled.button`
  margin-left: 6px;
  /* The glyph sits high in its box: lifted 2px it centres on the text. */
  margin-bottom: 2px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  cursor: pointer;
`;
