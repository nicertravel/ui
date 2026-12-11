import type { getChipType } from "../kit";
import type {
  SegmentDetailFulfillmentState,
  SegmentDetailReservationState,
} from "../types";

/** What the itinerary knows about a segment's order, in the API's shape. */
export interface SegmentPurchaseLike {
  readonly items: readonly {
    /** The provider's locator: only a reservation that was placed has one. */
    readonly externalReference?: string | null;
    readonly fulfillment: SegmentDetailFulfillmentState;
    readonly reservation: SegmentDetailReservationState;
  }[];
  readonly paid: boolean;
  readonly payOnSite: boolean;
}

/**
 * ONE vocabulary for "what happened to this segment", shared by the trip
 * itinerary, the public web itinerary and the purchases list.
 *
 * They used to disagree — the same confirmed stay read "Booked" under
 * Purchases and "Paid" in the itinerary — because each derived its own
 * ladder. The reservation leads, because a traveler looking at their trip
 * asks whether it is secured, not whether the money moved; that also lands
 * on the same word the order lifecycle uses (BOOKED = paid AND confirmed).
 * Payment only speaks when the reservation has nothing to say yet.
 *
 * An unpaid, unbooked segment gets nothing: "Pending" on every row is a
 * label that repeats rather than informs.
 */
export const segmentPurchaseChip = (
  purchase: SegmentPurchaseLike | null | undefined
): { icon: string; label: string } | null => {
  const state = segmentPurchaseState(purchase);

  return state ? SEGMENT_PURCHASE_CHIPS[state] : null;
};

type SegmentPurchaseState =
  | "BOOKED"
  | "CANCELLED"
  | "HELD"
  | "HOLD_EXPIRED"
  | "PAID"
  | "PAY_ON_SITE";

const SEGMENT_PURCHASE_CHIPS: Record<
  SegmentPurchaseState,
  { icon: string; label: string }
> = {
  BOOKED: { icon: "check", label: "Booked" },
  CANCELLED: { icon: "cancel", label: "Cancelled" },
  HELD: { icon: "clock", label: "Held" },
  HOLD_EXPIRED: { icon: "clock", label: "Hold expired" },
  PAID: { icon: "check", label: "Paid" },
  PAY_ON_SITE: { icon: "card", label: "Pay at property" },
};

const segmentPurchaseState = (
  purchase: SegmentPurchaseLike | null | undefined
): SegmentPurchaseState | null => {
  if (!purchase) {
    return null;
  }

  const has = (
    key: "fulfillment" | "reservation",
    ...states: string[]
  ): boolean => purchase.items.some((item) => states.includes(item[key]));

  if (has("reservation", "CANCELLED")) {
    return "CANCELLED";
  }

  if (
    has("reservation", "CONFIRMED") ||
    has("fulfillment", "ISSUED", "PARTIALLY_ISSUED")
  ) {
    return "BOOKED";
  }

  if (has("reservation", "HELD", "HOLDING")) {
    return "HELD";
  }

  // An unpaid checkout expires too, but only a hold had a locator: the
  // segment says the seats went back rather than reading as never booked.
  if (
    purchase.items.some(
      (item) => item.reservation === "EXPIRED" && item.externalReference
    )
  ) {
    return "HOLD_EXPIRED";
  }

  if (purchase.paid) {
    return "PAID";
  }

  if (purchase.payOnSite) {
    return "PAY_ON_SITE";
  }

  return null;
};

const SEGMENT_BOOKING_TAG_TYPES: Record<
  Exclude<SegmentPurchaseState, "BOOKED">,
  ReturnType<typeof getChipType>
> = {
  CANCELLED: "disabled",
  HELD: "warning",
  HOLD_EXPIRED: "warning",
  PAID: "default",
  PAY_ON_SITE: "default",
};

/**
 * The tag on a segment's booking card, in the chip's words. A plain
 * confirmation wears none — its codes already say it — so only a hold, a
 * cancellation or a payment still waiting on its booking speaks.
 */
export const segmentBookingTag = (
  purchase: SegmentPurchaseLike | null | undefined
): { label: string; type: ReturnType<typeof getChipType> } | null => {
  const state = segmentPurchaseState(purchase);

  if (!state || state === "BOOKED") {
    return null;
  }

  return {
    label: SEGMENT_PURCHASE_CHIPS[state].label,
    type: SEGMENT_BOOKING_TAG_TYPES[state],
  };
};
