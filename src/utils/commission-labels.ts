// Commissions, payouts, suppliers and the money received for them, in the
// words and tag colors the advisor portal and the Octopus staff console share.
//
// Each map is keyed by the API's own values. The maps carry no API types: an
// app indexes them with its client's types, so a value the API adds and a map
// lacks fails that app's type check.

import type { ChipType } from "./order-status";

/** Where a commission item's money stands (`paymentStatus`). */
export const COMMISSION_STATUS_LABELS = {
  // American spelling, as the commission docs write it.
  CANCELLED: "Canceled",
  DUE: "Owed",
  NOT_COMMISSIONABLE: "Not commissionable",
  OVERDUE: "Past due",
  PAID: "Paid",
  UPCOMING: "Upcoming",
} as const satisfies Record<string, string>;

export const commissionStatusChip = (
  status: keyof typeof COMMISSION_STATUS_LABELS
): ChipType => {
  if (status === "PAID") {
    return "positive";
  }

  if (status === "OVERDUE") {
    return "negative";
  }

  if (status === "DUE") {
    return "warning";
  }

  if (status === "CANCELLED" || status === "NOT_COMMISSIONABLE") {
    return "disabled";
  }

  return "default";
};

/** Days since travel ended, as the receivables aging reads them. */
export const AGING_BUCKET_LABELS = {
  "0_30": "0–30 days",
  "31_60": "31–60 days",
  "61_90": "61–90 days",
  "91_180": "91–180 days",
  "180_PLUS": "180+ days",
  NOT_TRAVELED: "Not traveled",
} as const satisfies Record<string, string>;

export const COMMISSION_CATEGORY_LABELS = {
  CAR_RENTAL: "Car rental",
  CONCIERGE: "Concierge",
  CRUISE: "Cruise",
  DMC: "DMC",
  FEE: "Fee",
  FLIGHT: "Flight",
  HOTEL: "Hotel",
  INSURANCE: "Insurance",
  OTHER: "Other",
  RAIL: "Rail",
  TOUR: "Tour",
  TRANSFER: "Transfer",
} as const satisfies Record<string, string>;

/** What earns the money. */
export const COMMISSION_KIND_LABELS = {
  CLIENT_FEE: "Client fee",
  CLIENT_NET_MARKUP: "Client-net markup",
  SUPPLIER_COMMISSION: "Supplier commission",
} as const satisfies Record<string, string>;

/** Where a commission item came from. */
export const COMMISSION_SOURCE_LABELS = {
  CHECKOUT: "Booked on Nicer",
  FILE_IMPORT: "Imported from a file",
  GDS_IMPORT: "GDS import",
  MANUAL: "Booked elsewhere",
} as const satisfies Record<string, string>;

/** How commission money travels. */
export const COMMISSION_CHANNEL_LABELS = {
  ACH: "ACH",
  ARC: "ARC",
  BSP: "BSP",
  CARD: "Card",
  CASH: "Cash",
  CHECK: "Check",
  HOST_STATEMENT: "Host statement",
  OTHER: "Other",
  STRIPE: "Stripe",
  WIRE: "Wire",
} as const satisfies Record<string, string>;

export const SUPPLIER_KIND_LABELS = {
  AIRLINE: "Airline",
  CAR_RENTAL: "Car rental",
  CRUISE_LINE: "Cruise line",
  DMC: "DMC",
  INSURANCE: "Insurance",
  OTHER: "Other",
  PROPERTY: "Hotel",
  RAIL: "Rail",
  TOUR_OPERATOR: "Tour operator",
  TRANSFER: "Transfer",
} as const satisfies Record<string, string>;

export const SUPPLIER_CONTACT_ROLE_LABELS = {
  ACCOUNTING: "Accounting",
  COMMISSIONS: "Commissions",
  OTHER: "Other",
  RESERVATIONS: "Reservations",
  SALES: "Sales",
} as const satisfies Record<string, string>;

/** What the reconciliation report lists. */
export const RECONCILIATION_EXCEPTION_LABELS = {
  OVERPAID_ITEM: "Overpaid booking",
  PENDING_CLAIM: "Pending claim",
  PENDING_REVIEW_LINE: "Payment to review",
  UNMATCHED_LINE: "Unmatched payment",
} as const satisfies Record<string, string>;

/** A row of a file of bookings, as the import read it. */
export const IMPORT_ROW_STATUS_LABELS = {
  COMMITTED: "Imported",
  DUPLICATE: "Already tracked",
  INVALID: "Needs fixing",
  SKIPPED: "Skipped",
  VALID: "Ready",
} as const satisfies Record<string, string>;

export const importRowStatusChip = (
  status: keyof typeof IMPORT_ROW_STATUS_LABELS
): ChipType => {
  if (status === "VALID" || status === "COMMITTED") {
    return "positive";
  }

  if (status === "INVALID") {
    return "negative";
  }

  if (status === "DUPLICATE") {
    return "warning";
  }

  return "disabled";
};

/** What an export lists. */
export const EXPORT_SUBJECT_LABELS = {
  AGENCY: "Everything",
  COMMISSION_INVOICES: "Commission invoices",
  COMMISSION_ITEMS: "Bookings",
  EARNINGS: "Earnings",
  PAYEES: "Payees",
  PAYMENTS: "Payments",
  PAYOUTS: "Payouts",
  REMITTANCES: "Money received",
  STATEMENTS: "Statements",
  SUPPLIERS: "Suppliers",
} as const satisfies Record<string, string>;

export const COMMISSION_EXPORT_STATUS_LABELS = {
  EXPIRED: "Expired",
  FAILED: "Failed",
  QUEUED: "Preparing",
  READY: "Ready",
  RUNNING: "Preparing",
} as const satisfies Record<string, string>;

export const commissionExportStatusChip = (
  status: keyof typeof COMMISSION_EXPORT_STATUS_LABELS
): ChipType => {
  if (status === "READY") {
    return "positive";
  }

  if (status === "FAILED") {
    return "negative";
  }

  if (status === "EXPIRED") {
    return "disabled";
  }

  return "default";
};

/** Who paid a remittance. */
export const REMITTANCE_PAYER_KIND_LABELS = {
  CLIENT: "Client",
  HOST: "Host agency",
  OTHER: "Other",
  SUPPLIER: "Supplier",
} as const satisfies Record<string, string>;

/** Why a line of a file is left out. */
export const LINE_EXCLUSION_REASON_LABELS = {
  DUPLICATE: "Duplicate",
  NOT_COMMISSION: "Not a commission",
  OTHER: "Other",
  OTHER_COMPANY: "Another agency's money",
} as const satisfies Record<string, string>;

/** Where a payment received stands: applied to bookings, or not yet. */
export const remittanceStatus = ({
  allocatedMinor,
  state,
  unallocatedMinor,
}: {
  allocatedMinor: number;
  /** The remittance's `state`. */
  state: string;
  unallocatedMinor: number;
}): { chip: ChipType; label: string } => {
  if (state === "DUPLICATE") {
    return { chip: "warning", label: "Duplicate" };
  }

  if (state === "VOID") {
    return { chip: "disabled", label: "Void" };
  }

  if (state === "DRAFT") {
    return { chip: "default", label: "In a batch" };
  }

  if (unallocatedMinor === 0) {
    return { chip: "positive", label: "Reconciled" };
  }

  return allocatedMinor === 0
    ? { chip: "default", label: "Unreconciled" }
    : { chip: "warning", label: "Partly reconciled" };
};

/** Where a line of a file stands in matching. */
export const LINE_MATCH_STATE_LABELS = {
  EXCLUDED: "Excluded",
  MATCHED: "Matched",
  PENDING_REVIEW: "Pending review",
  PROPOSED: "Suggested",
  UNMATCHED: "Unmatched",
  ZERO: "Zero payment",
} as const satisfies Record<string, string>;

export const lineMatchStateChip = (
  state: keyof typeof LINE_MATCH_STATE_LABELS
): ChipType => {
  if (state === "MATCHED") {
    return "positive";
  }

  if (state === "PROPOSED" || state === "PENDING_REVIEW") {
    return "warning";
  }

  return state === "UNMATCHED" ? "default" : "disabled";
};

/** Where a file of payments stands. */
export const REMITTANCE_BATCH_STATUS_LABELS = {
  AWAITING_UPLOAD: "Uploading",
  COMMITTED: "Reconciled",
  COMMITTING: "Reconciling",
  DISCARDED: "Discarded",
  FAILED: "Failed",
  PARSING: "Reading",
  READY: "Unreconciled",
  UNDONE: "Undone",
  UPLOADED: "Needs its columns",
} as const satisfies Record<string, string>;

export const remittanceBatchStatusChip = (
  status: keyof typeof REMITTANCE_BATCH_STATUS_LABELS
): ChipType => {
  if (status === "COMMITTED") {
    return "positive";
  }

  if (status === "FAILED") {
    return "negative";
  }

  if (status === "READY" || status === "UPLOADED") {
    return "warning";
  }

  return status === "DISCARDED" || status === "UNDONE" ? "disabled" : "default";
};

export const STATEMENT_STATUS_LABELS = {
  APPROVED: "Approved",
  OPEN: "Open",
  PAID: "Paid",
  PENDING_APPROVAL: "Pending approval",
  VOID: "Void",
} as const satisfies Record<string, string>;

export const statementStatusChip = (
  status: keyof typeof STATEMENT_STATUS_LABELS
): ChipType => {
  if (status === "PAID") {
    return "positive";
  }

  if (status === "PENDING_APPROVAL") {
    return "warning";
  }

  if (status === "VOID") {
    return "disabled";
  }

  return "default";
};

export const PAYOUT_STATUS_LABELS = {
  CANCELLED: "Cancelled",
  FAILED: "Failed",
  PAID: "Paid",
  PENDING: "Pending",
} as const satisfies Record<string, string>;

export const PAYOUT_METHOD_LABELS = {
  CHECK: "Check",
  MANUAL: "Paid outside Nicer",
  STRIPE_CONNECT: "Stripe transfer",
} as const satisfies Record<string, string>;

/** A commission item's reference: its display number when the API gives one. */
export function commissionBookingNumber({
  displayNumber,
  number,
}: {
  displayNumber?: string;
  number: string;
}): string {
  return displayNumber ?? number;
}

/** The reference shown for a booking linked to a remittance. */
export function remittanceBookingNumber({
  itemDisplayNumber,
  itemNumber,
}: {
  itemDisplayNumber?: string;
  itemNumber: string;
}): string {
  return itemDisplayNumber ?? itemNumber;
}
