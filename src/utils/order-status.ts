// An order's lifecycle, in the words and tag colors the Nicer apps show it.

/** A `Tag`'s `type`: the color a status wears. */
export type ChipType =
  | "default"
  | "positive"
  | "warning"
  | "negative"
  | "disabled";

/** An order's `status`, as the staff and advisor screens name it. */
export const ORDER_STATUS_LABELS = {
  AWAITING_PAYMENT: "Awaiting payment",
  BOOKED: "Booked",
  CANCELLATION_PROCESSING: "Cancelling",
  CANCELLED: "Cancelled",
  DRAFT: "Checkout draft",
  EXPIRED: "Expired",
  FAILED: "Failed",
  HELD: "Held",
  HOLDING: "Creating hold",
  NEEDS_ATTENTION: "Needs attention",
  PAYMENT_PROCESSING: "Processing payment",
  TICKETING: "Issuing tickets",
} as const satisfies Record<string, string>;

/** An order's `status`. */
export type OrderStatus = keyof typeof ORDER_STATUS_LABELS;

/** The tag color of an order's `status`. */
export const getChipType = (status: OrderStatus): ChipType => {
  if (status === "BOOKED") {
    return "positive";
  }

  if (status === "NEEDS_ATTENTION" || status === "FAILED") {
    return "negative";
  }

  if (
    status === "HOLDING" ||
    status === "PAYMENT_PROCESSING" ||
    status === "TICKETING" ||
    status === "CANCELLATION_PROCESSING"
  ) {
    return "warning";
  }

  if (status === "CANCELLED" || status === "EXPIRED") {
    return "disabled";
  }

  return "default";
};
