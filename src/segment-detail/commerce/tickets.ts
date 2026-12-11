import type {
  SegmentDetailOrder as Order,
  SegmentDetailOrderFulfillment,
} from "../types";

export type TicketFulfillment = Extract<
  SegmentDetailOrderFulfillment,
  { kind: "TICKET" }
>;

/** Airlines print an e-ticket as its 3-digit airline code, then the rest. */
export const ticketLabel = (ticketNumber: string): string =>
  /^\d{13}$/u.test(ticketNumber)
    ? `${ticketNumber.slice(0, 3)} ${ticketNumber.slice(3)}`
    : ticketNumber;

/** An age said aloud only when it isn't an adult's. */
export const AGE_LABELS: Record<string, string> = {
  CHILD: "Child",
  INFANT: "Infant",
};

/**
 * A traveler's age band. The quote counts adults, children and infants per
 * role in that order, and the checkout fills its forms — and so the order's
 * travelers — in the same order, so a traveler's place in their role says
 * which band they are.
 */
export const ageBandOf = (
  order: Order,
  participant: Order["participants"][number]
): string | null => {
  const bands =
    order.participantRequirements?.slots.find(
      (slot) => slot.role === participant.role
    )?.ageBands ?? [];

  let place = order.participants
    .filter((other) => other.role === participant.role)
    .findIndex((other) => other.participantId === participant.participantId);

  for (const band of bands) {
    if (place < band.count) {
      return band.type;
    }

    place -= band.count;
  }

  return null;
};

/** A booked flight whose tickets are on their way: one missing is pending. */
const TICKETS_ON_THE_WAY = new Set(["PARTIALLY_ISSUED", "PENDING_ISSUANCE"]);

export const ticketsOnTheWay = (order: Order): boolean =>
  order.productType === "FLIGHT" &&
  TICKETS_ON_THE_WAY.has(order.fulfillment?.state ?? "");

export const ticketsFor = (
  order: Order,
  participantId: string
): TicketFulfillment[] =>
  (order.fulfillment?.items ?? []).filter(
    (item): item is TicketFulfillment =>
      item.kind === "TICKET" && item.passengerReference === participantId
  );
