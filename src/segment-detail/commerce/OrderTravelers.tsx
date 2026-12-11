import styled from "styled-components";

import { Tag, Tooltip } from "../kit";
import { hotelProgramOf } from "../traveler/choices";
import type { SegmentDetailOrder as Order } from "../types";
import CopyCode from "./CopyCode";
import {
  AGE_LABELS,
  ageBandOf,
  ticketLabel,
  ticketsFor,
  ticketsOnTheWay,
} from "./tickets";

type HotelMembership = NonNullable<
  Order["participants"][number]["hotelMembership"]
>;

/**
 * "Marriott Bonvoy ••••6789": the hotel membership a guest's member rate was
 * booked with, by its program, else the chain's, with the masked number the
 * API sends. The hotel may ask to see it at check-in.
 */
export const hotelMembershipLabel = (membership: HotelMembership): string =>
  `${membership.programName ?? hotelProgramOf(membership.chainCode) ?? "Hotel membership"} ${membership.maskedNumber}`;

/**
 * A guest's membership as `hotelMembershipLabel` writes it, null without one,
 * from any participant shape: the API sends it, but the copied order
 * contract some screens still type with predates it.
 */
export const hotelMembershipOf = (participant: {
  hotelMembership?: HotelMembership | null;
  participantId: string;
}): string | null =>
  participant.hotelMembership
    ? hotelMembershipLabel(participant.hotelMembership)
    : null;

interface Props {
  /** When provided (portal), a resolvable traveler's avatar opens their profile. */
  onOpenTraveler?: (userId: string) => void;
  order: Order;
  /** Maps a participant's display name to a platform userId, when one exists. */
  travelerUserId?: (displayName: string | null) => string | undefined;
}

const ROLE_LABELS: Record<string, string> = {
  DRIVER: "Driver",
  GUEST: "Guest",
  INSURED: "Insured",
  PAYER: "Payer",
  TRAVELER: "Traveler",
};

const initials = (name: string | null): string =>
  (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("") || "•";

/**
 * Who is on an order, one row each: their initials, name, the contact the
 * order holds (masked unless the viewer may see it), on a hotel the
 * membership a member rate was booked with, and on flights the e-ticket
 * issued to them, a tap to copy. The host names the group, so a
 * row names its role only when one order mixes them (travelers and their
 * payer). The order drawers and the checkout show the same rows, one
 * traveler or nine.
 */
export default function OrderTravelers({
  onOpenTraveler,
  order,
  travelerUserId,
}: Props) {
  if (order.participants.length === 0) {
    return null;
  }

  const mixedRoles =
    new Set(order.participants.map((participant) => participant.role)).size > 1;

  const ticketsPending = ticketsOnTheWay(order);

  return (
    <Styles>
      {order.participants.map((participant) => {
        const tickets = ticketsFor(order, participant.participantId);

        const contact = [
          participant.email ?? participant.emailMasked,
          participant.phone ?? participant.phoneMasked,
        ]
          .filter(Boolean)
          .join(" · ");

        const userId = travelerUserId?.(participant.displayName);

        const openProfile =
          userId && onOpenTraveler ? () => onOpenTraveler(userId) : undefined;

        return (
          <li key={participant.participantId}>
            {openProfile ? (
              <Tooltip label="View traveler">
                <button
                  aria-label={`Open ${participant.displayName ?? "traveler"}'s profile`}
                  className="avatar t-xxs clickable"
                  onClick={openProfile}
                  type="button"
                >
                  {initials(participant.displayName)}
                </button>
              </Tooltip>
            ) : (
              <span className="avatar t-xxs">
                {initials(participant.displayName)}
              </span>
            )}

            <div className="who">
              <div className="t-xs name">
                <span className="display-name">
                  {participant.displayName ?? "Traveler"}
                </span>
                {mixedRoles ? (
                  <Tag
                    label={ROLE_LABELS[participant.role] ?? participant.role}
                    type="default"
                  />
                ) : null}
                {/* A child or an infant says so: an infant on a lap may
                    carry no ticket of their own, and the row explains why. */}
                {AGE_LABELS[ageBandOf(order, participant) ?? ""] ? (
                  <Tag
                    label={AGE_LABELS[ageBandOf(order, participant) ?? ""]}
                    type="default"
                  />
                ) : null}
              </div>

              {contact ? <p className="t-xxs muted">{contact}</p> : null}

              {participant.hotelMembership ? (
                <p className="t-xxs ticket">
                  <span className="what">Member rate</span>
                  <b className="code">
                    {hotelMembershipLabel(participant.hotelMembership)}
                  </b>
                </p>
              ) : null}

              {tickets.map((ticket) => (
                <p className="t-xxs ticket" key={ticket.fulfillmentId}>
                  <span className="what">E-ticket</span>
                  <b className="code">{ticketLabel(ticket.ticketNumber)}</b>
                  <CopyCode
                    code={ticket.ticketNumber}
                    label={`${participant.displayName ?? "traveler"}'s e-ticket`}
                    size="s"
                  />
                </p>
              ))}
              {tickets.length === 0 && ticketsPending ? (
                <p className="t-xxs ticket">
                  <span className="what">E-ticket</span>
                  <span className="what">Being issued</span>
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </Styles>
  );
}

const Styles = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;

  li {
    display: flex;
    gap: 12px;
    padding: 10px 0;

    &:last-child {
      padding-bottom: 0;
    }

    & + li {
      border-top: 1px solid var(--borderSoft);
    }
  }

  .avatar {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--bgSoft);
    color: var(--textNormal);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;

    &.clickable {
      cursor: pointer;
      transition: 150ms;

      &:hover {
        background: var(--bgMedium);
        color: var(--highlight);
      }
    }
  }

  .who {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;

    .name {
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--highlight);
      font-weight: 600;

      .ui-tag {
        flex: none;
        font-weight: 400;
      }
    }

    /* A long name gives way before the role chip does. */
    .display-name {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ticket {
      margin: 6px 0 0;
      display: flex;
      align-items: center;
      gap: 8px;

      .what {
        color: var(--textSoft);
      }
    }

    .code {
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.4px;
      color: var(--highlight);
      user-select: all;
    }
  }

  .muted {
    margin: 0;
    color: var(--textSoft);
    overflow-wrap: anywhere;
  }
`;
