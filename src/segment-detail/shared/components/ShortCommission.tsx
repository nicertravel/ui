import type { ReactNode } from "react";

import { Tooltip } from "../../kit";

/**
 * What a rate's or an offer's commission is when it's quoted: the
 * supplier's commission before any split, estimated until the supplier
 * pays it. Every place that names the figure says it this way.
 */
export const GROSS_COMMISSION = "Estimated gross commission";

/**
 * A rate the hotel marks commissionable without an amount or a percentage
 * (`supplierCommissionState` is `TO_BE_ENTERED`): the advisor enters the
 * amount in Commissions, and Nicer never fills one in.
 */
export const COMMISSION_NOT_STATED =
  "Commissionable · amount not stated by the hotel";

/**
 * A commission shown short, as a result card's chip ("C $120",
 * "$45 Commission"), named in full on hover so the figure isn't a guess.
 * The chip keeps its own styles; this only wraps it.
 */
export default function ShortCommission({
  children,
  className,
  label = GROSS_COMMISSION,
}: {
  children: ReactNode;
  /** Its place in the card's layout, since it becomes the card's item. */
  className?: string;
  /** The chip named in full. */
  label?: string;
}) {
  return (
    <Tooltip className={className} label={label}>
      {children}
    </Tooltip>
  );
}
