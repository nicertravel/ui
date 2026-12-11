import type { ReactNode } from "react";

import { formatMinor } from "../kit";
import type { SegmentDetailPriceSnapshot } from "../types";

type Rows = readonly { amountMinor: number }[];

const sumMinor = (rows: Rows | undefined): number =>
  (rows ?? []).reduce((total, row) => total + row.amountMinor, 0);

/** Whether the quote itemised its price (manual items only know a total). */
export const hasPriceBreakdown = (
  snapshot: SegmentDetailPriceSnapshot | null | undefined
): snapshot is SegmentDetailPriceSnapshot => snapshot?.baseMinor != null;

/**
 * A quote's breakdown as list rows — base, taxes, fees and discount — for the
 * host's own summary list, which adds its total and anything else around
 * them. Every amount is in the snapshot's own currency: its total is too, so
 * a host that shows these rows prices its total from the same snapshot.
 */
export default function PriceSnapshotLines({
  snapshot,
  taxesInfo,
}: {
  snapshot: SegmentDetailPriceSnapshot | null | undefined;
  /** Beside "Taxes": a flight explains its one aggregated amount. */
  taxesInfo?: (feesListed: boolean) => ReactNode;
}) {
  if (!hasPriceBreakdown(snapshot)) {
    return null;
  }

  const { currency } = snapshot;

  const lines = [
    { amountMinor: snapshot.baseMinor ?? 0, label: "Base fare" },
    { amountMinor: sumMinor(snapshot.taxes), label: "Taxes" },
    { amountMinor: sumMinor(snapshot.fees), label: "Fees" },
    { amountMinor: -sumMinor(snapshot.discounts), label: "Discount" },
  ].filter((line, index) => index === 0 || line.amountMinor !== 0);

  return (
    <>
      {lines.map((line) => (
        <li className="line" key={line.label}>
          <p className="t-xs">
            {line.label}
            {line.label === "Taxes" && taxesInfo
              ? taxesInfo(sumMinor(snapshot.fees) !== 0)
              : null}
          </p>
          <p className="t-xs">{formatMinor(line.amountMinor, currency)}</p>
        </li>
      ))}
    </>
  );
}
