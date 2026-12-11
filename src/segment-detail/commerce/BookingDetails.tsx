import styled from "styled-components";

import type { getChipType } from "../kit";
import { Icon, Tag } from "../kit";
import type { SegmentDetailOrder as Order } from "../types";
import AirDeskNotice, {
  airDepartmentTicketingNote,
  airDeskFor,
} from "./AirDeskNotice";
import CopyCode from "./CopyCode";
import OrderTravelers from "./OrderTravelers";
import { airlineCodes, BOOKING_ID_LABEL } from "./reservation-codes";
import { useTimeLeft } from "./use-time-left";

interface Props {
  /**
   * The traveler's own trip. A hotel, car or policy hands the traveler its
   * own number to quote at the desk; the agency's reference is for advisors,
   * and shows to a traveler only when there is no other code.
   */
  forTraveler?: boolean;
  holdExpiresAt: string | null;
  /** Locators from the purchase projection — shown when the order hasn't loaded (or for orders the projection knows that we didn't fetch). */
  locators: string[];
  /** When provided (portal), a resolvable traveler's avatar opens their profile. */
  onOpenTraveler?: (userId: string) => void;
  order?: Order | null;
  /** A booking that isn't simply confirmed says so; a confirmed one has none. */
  tag: { label: string; type: ReturnType<typeof getChipType> } | null;
  /** Maps a participant's display name to a platform userId, when one exists. */
  travelerUserId?: (displayName: string | null) => string | undefined;
}

/** Who is on the booking, by the role they all share. */
const PEOPLE_LABELS: Record<string, [one: string, many: string]> = {
  DRIVER: ["Driver", "Drivers"],
  GUEST: ["Guest", "Guests"],
  INSURED: ["Insured", "Insured"],
  PAYER: ["Payer", "Payers"],
  TRAVELER: ["Traveler", "Travelers"],
};

const peopleLabel = (participants: Order["participants"]): string => {
  const roles = new Set(participants.map((participant) => participant.role));
  const [role] = roles;

  const [one, many] =
    roles.size === 1 && role && PEOPLE_LABELS[role]
      ? PEOPLE_LABELS[role]
      : ["Person", "People"];

  return participants.length === 1 ? one : `${many} · ${participants.length}`;
};

interface Reference {
  code: string;
  label: string;
}

/**
 * The codes worth quoting, each once: the product's own number first (the
 * airline's PNR, the hotel's confirmation, the car's voucher, the policy), then
 * the agency's booking reference, a flight's Booking ID. A provider that hands
 * back the same code for both shows it once, as the product's.
 */
const bookingReferences = (
  order: Order | null | undefined,
  locators: string[],
  forTraveler: boolean
): Reference[] => {
  const references: Reference[] = order ? airlineCodes(order) : [];

  for (const item of order?.fulfillment?.items ?? []) {
    if (item.kind === "HOTEL_CONFIRMATION") {
      references.push({
        code: item.confirmationNumber,
        label: "Confirmation number",
      });
    }

    if (item.kind === "VOUCHER") {
      references.push({
        code: item.voucherReference,
        label:
          order?.productSnapshot.kind === "CAR_RENTAL"
            ? "Rental confirmation"
            : "Voucher",
      });
    }

    if (item.kind === "POLICY") {
      references.push({ code: item.policyNumber, label: "Policy number" });
    }
  }

  if (
    order?.productSnapshot.kind === "CAR_RENTAL" ||
    !(forTraveler && references.length > 0)
  ) {
    const agency = [order?.reservation?.providerLocator, ...locators];

    const label =
      order?.productType === "FLIGHT" ? BOOKING_ID_LABEL : "Booking reference";

    for (const code of agency) {
      if (code) {
        references.push({ code, label });
      }
    }
  }

  const seen = new Set<string>();

  return references.filter((reference) => {
    if (seen.has(reference.code)) {
      return false;
    }

    seen.add(reference.code);

    return true;
  });
};

/**
 * What the booking actually IS once it's placed: the codes someone would
 * quote at a desk, each a tap to copy, and who's on it — on flights, with
 * the ticket issued to each traveler. The tag only speaks when the booking
 * isn't simply confirmed; a hold counts down to when it lapses.
 */
export default function BookingDetails({
  forTraveler = false,
  holdExpiresAt,
  locators,
  onOpenTraveler,
  order,
  tag,
  travelerUserId,
}: Props) {
  const hold = useTimeLeft(holdExpiresAt);
  const isFlight = order?.productType === "FLIGHT";

  const paymentRequired =
    isFlight && order.checkoutIntent === "BOOK" && order.status === "HELD";

  const participants = order?.participants ?? [];
  const references = bookingReferences(order, locators, forTraveler);
  // An agency that runs its own air desk: its advisors write there for a
  // flight's changes and cancellations.
  const airDesk = forTraveler ? undefined : airDeskFor(order);
  const ticketingNote = airDepartmentTicketingNote(order);

  if (!(tag || references.length > 0 || participants.length > 0)) {
    return null;
  }

  return (
    <Styles>
      <header>
        <p className="t-xs title">Booking</p>
        {tag ? (
          <Tag
            label={paymentRequired ? "Payment required" : tag.label}
            type={tag.type}
          />
        ) : null}
      </header>

      {hold.left || hold.expired ? (
        <p className="t-xxs deadline">
          <Icon name="clock" size={14} />
          {hold.left
            ? `${isFlight ? "Payment due" : "Expires"} in ${hold.left}`
            : isFlight
              ? "Payment window ended"
              : "Hold expired"}
        </p>
      ) : null}

      {references.length > 0 ? (
        <dl className="references">
          {references.map((reference) => (
            <div className="reference" key={reference.code}>
              <dt className="t-xxs">{reference.label}</dt>
              <dd>
                <span className="t-s code">{reference.code}</span>
                <CopyCode
                  code={reference.code}
                  label={
                    /(?:ID|PNR)$/u.test(reference.label)
                      ? reference.label
                      : reference.label.toLowerCase()
                  }
                />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {order && participants.length > 0 ? (
        <div className="people">
          <p className="t-xxs people-label">{peopleLabel(participants)}</p>
          <OrderTravelers
            onOpenTraveler={onOpenTraveler}
            order={order}
            travelerUserId={travelerUserId}
          />
        </div>
      ) : null}

      {ticketingNote ? (
        <div className="air-desk">
          <p className="t-xxs people-label">Ticketing</p>
          <p className="t-xs">{ticketingNote}</p>
        </div>
      ) : null}

      {airDesk ? (
        <div className="air-desk">
          <p className="t-xxs people-label">Changes and cancellations</p>
          <AirDeskNotice
            desk={airDesk}
            locator={order?.reservation?.providerLocator}
          />
        </div>
      ) : null}
    </Styles>
  );
}

// Styles
const Styles = styled.section`
  border: 1px solid var(--borderSoft);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    .title {
      margin: 0;
      font-weight: 700;
    }
  }

  /* Sits with the tag it explains, closer than the sections below. */
  .deadline {
    margin: -8px 0 0;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--textNormal);

    .ui-icon {
      color: var(--textWarning);
    }
  }

  /* Label over value, as the kit's key-value rows: the label whispers, the
     code is the thing you copy. Two side by side where they fit. */
  .references {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 12px 24px;
  }

  .reference {
    min-width: 0;

    dt {
      color: var(--textSoft);
    }

    /* The copy button sits right after its code, as on a traveler's
       e-ticket — not at the far edge, away from what it copies. */
    dd {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  .code {
    min-width: 0;
    color: var(--highlight);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.5px;
    overflow-wrap: anywhere;
    user-select: all;
  }

  .people,
  .air-desk {
    padding-top: 14px;
    border-top: 1px solid var(--borderSoft);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .people-label {
    margin: 0;
    color: var(--textSoft);
  }
`;
