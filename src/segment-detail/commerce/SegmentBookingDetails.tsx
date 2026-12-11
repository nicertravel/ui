import type {
  SegmentDetailPurchase,
  SegmentDetailOrderResource,
} from "../types";
import BookingDetails from "./BookingDetails";
import { segmentBookingTag, segmentPurchaseChip } from "./labels";

const BOOKED = ["CONFIRMED", "HELD", "HOLDING"];
const ON_HOLD = ["HELD", "HOLDING"];

/**
 * What Commerce did with an itinerary segment: its chip, its references and
 * the order to read for the rest. A held segment reads its held order — the
 * projection carries the reservation STATE but not its clock — and any other
 * booked one its first order, whose participants and tickets name each
 * traveler.
 */
export const segmentBooking = (
  purchase: SegmentDetailPurchase | null | undefined
) => {
  const items = purchase?.items ?? [];
  const booked = items.filter((item) => BOOKED.includes(item.reservation));

  const heldOrderId =
    booked.find((item) => ON_HOLD.includes(item.reservation))?.orderId ?? null;

  const orderId = heldOrderId ?? booked[0]?.orderId ?? undefined;

  const locators = [
    ...new Set(
      items
        .map((item) => item.externalReference)
        .filter((reference): reference is string => Boolean(reference))
    ),
  ];

  const status = segmentPurchaseChip(purchase);

  return {
    heldOrderId,
    locators,
    /** The order the host fetches for this block, if any. */
    orderId,
    /**
     * Whether there is a booking to show — a code to quote, the record
     * locator or the provider's reference. Hosts skip the frame without
     * one: a rate's "Pay at property", an expired order or a paid quote is
     * not a booking yet.
     */
    shown: locators.length > 0,
    status,
    /** The booking card's tag: none for a plain confirmation. */
    tag: segmentBookingTag(purchase),
  };
};

/**
 * THE Booking block of an itinerary segment — the advisor's drawer and the
 * traveler's trip: status, references, when a hold lapses, and each traveler
 * with their ticket. The host fetches `segmentBooking(purchase).orderId` with
 * its own client and hands the answer over.
 */
export default function SegmentBookingDetails({
  forTraveler = false,
  onOpenTraveler,
  order,
  purchase,
  travelerUserId,
}: {
  /** The traveler's own trip: the product's number, not the agency's. */
  forTraveler?: boolean;
  /** The advisor's drawer opens a traveler's profile from their avatar. */
  onOpenTraveler?: (userId: string) => void;
  order?: SegmentDetailOrderResource | null;
  purchase: SegmentDetailPurchase | null | undefined;
  travelerUserId?: (displayName: string | null) => string | undefined;
}) {
  const booking = segmentBooking(purchase);
  // An order recorded by hand has no checkout to read the hold from.
  const detail = order && !("entryMethod" in order) ? order : undefined;

  const holdExpiresAt = booking.heldOrderId
    ? detail?.productType === "FLIGHT"
      ? detail.reservation.paymentDeadline
      : (detail?.paymentTerms?.holdExpiresAt ??
        detail?.reservation?.holdExpiresAt ??
        null)
    : null;

  if (!booking.shown) {
    return null;
  }

  return (
    <BookingDetails
      forTraveler={forTraveler}
      holdExpiresAt={holdExpiresAt}
      locators={booking.locators}
      onOpenTraveler={onOpenTraveler}
      order={detail}
      tag={booking.tag}
      travelerUserId={travelerUserId}
    />
  );
}
