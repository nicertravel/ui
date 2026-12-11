import styled from "styled-components";

import type { SegmentDetailOrder as Order } from "../types";
import CopyCode from "./CopyCode";

interface AirDesk {
  email: string;
}

/**
 * Agencies whose own air department changes and cancels their flights,
 * which Nicer can't change. Avenue Two asked for theirs on every flight
 * booking their advisors open.
 */
const AIR_DESKS: Record<string, AirDesk> = {
  a2: { email: "airdept@avenuetwotravel.com" },
};

export const airDeskFor = (
  order: Pick<Order, "companyName" | "productType"> | null | undefined
): AirDesk | undefined =>
  order?.productType === "FLIGHT" ? AIR_DESKS[order.companyName] : undefined;

/**
 * What the advisor and the traveler read while the agency's air department holds
 * a flight for ticketing. Null for any other booking: most are issued at once.
 */
export const airDepartmentTicketingNote = (
  order: Pick<Order, "fulfillment" | "status"> | null | undefined
): string | null =>
  order?.status === "TICKETING" && order.fulfillment?.agencyTicketing?.queuedAt
    ? "With the air department. They issue the ticket and charge the card then."
    : null;

/**
 * Where an agency's advisors send a flight's changes and cancellations: the
 * air department's address, a tap to write (the record locator already in
 * the subject) or to copy it, as every code in a booking copies. The host
 * labels it in its own idiom.
 */
export default function AirDeskNotice({
  desk,
  locator,
}: {
  desk: AirDesk;
  locator?: string | null;
}) {
  const subject = locator
    ? `Flight change or cancellation · ${locator}`
    : "Flight change or cancellation";

  return (
    <Styles>
      <p className="t-xs">
        For changes and cancellations, contact the air department.
      </p>
      <p className="address">
        <a
          className="t-xs"
          href={`mailto:${desk.email}?subject=${encodeURIComponent(subject)}`}
        >
          {desk.email}
        </a>
        <CopyCode code={desk.email} label="air department email" size="s" />
      </p>
    </Styles>
  );
}

const Styles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;

  p {
    margin: 0;
  }

  .address {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;

    a {
      min-width: 0;
      color: var(--highlight);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 3px;
      overflow-wrap: anywhere;
    }
  }
`;
