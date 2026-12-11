// Shared utility functions
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";

import {
  companyProgrammeName,
  programmeNameOf,
} from "../lodging/rate-programmes";

dayjs.extend(duration);

/**
 * The commission chip: "C" fused to the currency's mark, so it stays short in
 * any currency — C$ 395, C€ 40, C PEN 395, C MX$ 395, C COP 380,123.
 *
 * Whole units, like the price beside it, except under 10: rounding a $0.30
 * rate to 0 told advisors a commissionable stay paid nothing.
 */
export const formatComission = (amount: number, currency = "USD"): string => {
  const parts = new Intl.NumberFormat("en-US", {
    // Intl throws on an absent currency code; same default as formatCurrency.
    currency: currency || "USD",
    maximumFractionDigits: amount % 100 === 0 || amount >= 1000 ? 0 : 2,
    style: "currency",
  }).formatToParts(amount / 100);

  const mark = parts.find((part) => part.type === "currency")?.value ?? "";

  const number = parts
    .filter((part) => part.type !== "currency" && part.type !== "literal")
    .map((part) => part.value)
    .join("");

  // A mark with letters (PEN, COP, MX$) reads as its own word: "C PEN", not
  // "CPEN". A bare symbol fuses: "C$", "C€".
  return /[A-Za-z]/u.test(mark) ? `C ${mark} ${number}` : `C${mark} ${number}`;
};

/** Lowercase without accents, as a list's search compares: "Aérea" is "aerea". */
export const folded = (value: string): string =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const capitalizeWords = (str: string) =>
  str
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\B\w/g, (c) => c.toLowerCase())
    .replaceAll("_", " ");

export function formatDuration(iso: string): string {
  const d = dayjs.duration(iso);

  return `${d.hours()} h ${d.minutes()} m`;
}

/** Whole-journey totals run past a day, so hours are not wrapped at 24. */
export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${minutes % 60} m`;
}

/**
 * The wait between a landing and the next departure. An overnight connection
 * can run past a day, so hours are not wrapped at 24 ("26 h 5 m", never
 * "2 h 5 m").
 */
export function getLayoverDuration(
  arrival: string,
  nextDeparture: string
): string {
  return formatMinutes(
    Math.max(dayjs(nextDeparture).diff(dayjs(arrival), "minute"), 0)
  );
}

/** An itinerary day alone, or with its clock when the segment has one. */
export function formatItineraryDate(date: string): string {
  if (date.length === 10) {
    return dayjs(date).format("MMM D, YYYY");
  }

  return dayjs(date).format("MMM D, YYYY h:mm A");
}

export function formatDateTime(date: string): string {
  return dayjs(date).format("MMM D, YYYY, h:mm A");
}

export const rateCodeFullNameGetter = (
  code: string,
  company: string
): string => {
  const name = programmeNameOf(code, company);

  if (!name) {
    return code;
  }

  // DLX's programmes are known by name alone.
  return code === "DLX" && !companyProgrammeName(code, company)
    ? name
    : `${name} (${code})`;
};

/**
 * ACRISS category letter, in words.
 *
 * Providers describe a car's class as the first letter of its ACRISS code,
 * and "Economy · I" tells a traveler nothing. Unknown or already-verbal
 * values pass through untouched.
 */
const ACRISS_CATEGORY: Record<string, string> = {
  C: "Compact",
  D: "Compact Elite",
  E: "Economy",
  F: "Fullsize",
  G: "Fullsize Elite",
  H: "Economy Elite",
  I: "Intermediate",
  J: "Intermediate Elite",
  L: "Luxury",
  M: "Mini",
  N: "Mini Elite",
  O: "Oversize",
  P: "Premium",
  R: "Standard Elite",
  S: "Standard",
  U: "Premium Elite",
  W: "Luxury Elite",
  X: "Special",
};

export const carCategoryLabel = (category?: string | null): string => {
  if (!category) {
    return "";
  }

  const trimmed = category.trim();

  return (
    (trimmed.length === 1 && ACRISS_CATEGORY[trimmed.toUpperCase()]) || trimmed
  );
};
