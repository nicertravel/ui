import type { SegmentDetailOrder as Order } from "../types";

/** A code of a reservation, and who knows it. */
export interface ReservationCode {
  /** The airline whose website and desks look this code up, by name. */
  airline?: string;
  code: string;
  label: string;
}

/**
 * What a flight's provider locator is called: it reads as the booking's own
 * ID, since agencies show it in their own brand.
 */
export const BOOKING_ID_LABEL = "Booking ID";

/**
 * Each airline's own PNR, the code a traveler can use with that airline.
 * Several airlines on one reservation are told apart by name.
 */
export const airlineCodes = (order: Order): ReservationCode[] => {
  const confirmations = order.reservation?.supplierConfirmations ?? [];

  if (confirmations.length === 0) {
    return [];
  }

  const product = order.currentProductSnapshot ?? order.productSnapshot;

  const carriers =
    product.kind === "FLIGHT"
      ? product.slices.flatMap((slice) =>
          slice.legs.map((leg) => leg.marketingCarrier)
        )
      : [];

  return confirmations.map(({ marketingCarrierCode, supplierConfirmation }) => {
    const airline =
      carriers.find((carrier) => carrier.code === marketingCarrierCode)?.name ??
      marketingCarrierCode;

    return {
      airline,
      code: supplierConfirmation,
      label: confirmations.length > 1 ? `${airline} PNR` : "Airline PNR",
    };
  });
};
