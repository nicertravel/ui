import type { SegmentDetailLodging } from "../types";

/**
 * What the supplier's commission on a booked stay is: an amount the supplier
 * stated, one the advisor still enters (a provider's commissionable rate that
 * names none), or none.
 */
export const supplierCommissionState = (
  snapshot: NonNullable<SegmentDetailLodging["commercialSnapshot"]>
): "EXPECTED" | "NONE" | "TO_BE_ENTERED" => {
  if ((snapshot.expectedSupplierCommission?.amountMinor ?? 0) > 0) {
    return "EXPECTED";
  }

  const { isCommissionable, source } = snapshot.calculationInputs;

  return isCommissionable !== false && source === "PROVIDER_RATE"
    ? "TO_BE_ENTERED"
    : "NONE";
};
