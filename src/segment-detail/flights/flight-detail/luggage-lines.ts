import { formatMinor } from "../../kit";
import { getInferredFlightType } from "../../shared/flight-utils";
import type {
  SegmentDetailFlight,
  SegmentDetailBaggageCharge,
  SegmentDetailBaggageSize,
  SegmentDetailBaggageWeight,
  SegmentDetailFlightOffer as FlightOffer,
  SegmentDetailFareOption,
  SegmentDetailTripFlightLeg as FlightItinerary,
} from "../../types";
import { itineraryLegLabels, offerSliceLabel } from "../journey/journey";

type Allowance = NonNullable<SegmentDetailFareOption["baggage"]>[number];

/** One row of the luggage section: a kind of bag and what the fare says. */
export interface LuggageLine {
  /** Also the icon's file name. */
  kind: "carryOn" | "checked" | "extra";
  label: string;
  /** One per item, each on its own line. */
  values: string[];
}

/** The passengers who carry the same on a flight, and what that is. */
export interface PassengerLuggage {
  lines: LuggageLine[];
  /** "Adult and child"; absent when every passenger carries the same. */
  passengers?: string;
}

/** The flights that carry the same luggage, and what that is. */
export interface LuggageGroup {
  byPassenger: PassengerLuggage[];
  /** "Return · SCL → BOG"; absent when every flight carries the same. */
  title?: string;
}

const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth"];

/** Airlines file "every extra bag" as pieces 1 to 99. */
const EVERY_PIECE = 99;

const weightText = (weight: SegmentDetailBaggageWeight): string =>
  `${weight.value} ${weight.unit.toLowerCase()}`;

const sizeText = (size: SegmentDetailBaggageSize): string =>
  size.dimensions
    ? `${size.dimensions.join(" × ")} ${size.unit.toLowerCase()}`
    : `${size.linear} linear ${size.unit.toLowerCase()}`;

/** "up to 23 kg and 158 linear cm", with "each" when it caps every piece. */
const limitsText = (
  weight: SegmentDetailBaggageWeight | null | undefined,
  size: SegmentDetailBaggageSize | null | undefined,
  each: boolean
): string | null => {
  const limits = [
    weight ? weightText(weight) : null,
    size ? sizeText(size) : null,
  ].filter((limit): limit is string => limit !== null);

  return limits.length
    ? `up to ${limits.join(" and ")}${each ? " each" : ""}`
    : null;
};

/** The airline's capitals read as a sentence: "PERSONAL ITEM" → "Personal item". */
export const sentence = (text: string): string => {
  const lower = text.trim().toLowerCase();

  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** "1 bag, up to 10 kg and 118 linear cm", "Not included". */
const allowanceText = (bag: Allowance): string => {
  const note = bag.description ? ` (${sentence(bag.description)})` : "";

  if (bag.pieces === null) {
    const limits = limitsText(bag.weight, bag.size, false);

    return limits ? `${capitalize(limits)} in total${note}` : `Included${note}`;
  }

  if (bag.pieces === 0) {
    return "Not included";
  }

  const limits = limitsText(bag.weight, bag.size, bag.pieces > 1);

  return `${bag.pieces} ${bag.pieces === 1 ? "bag" : "bags"}${limits ? `, ${limits}` : ""}${note}`;
};

const pieceName = (piece: number): string =>
  ORDINALS[piece - 1] ?? `${piece}th`;

/** "First extra bag $100.80", "Every extra bag $62.00", "Third and later $150.00 each". */
const chargeText = (charge: SegmentDetailBaggageCharge): string => {
  const price = formatMinor(charge.price.amountMinor, charge.price.currency);

  if (charge.firstPiece === charge.lastPiece) {
    return `${pieceName(charge.firstPiece)} extra bag ${price}`;
  }

  if (charge.lastPiece >= EVERY_PIECE) {
    return charge.firstPiece === 1
      ? `Every extra bag ${price}`
      : `${pieceName(charge.firstPiece)} extra bag and later ${price} each`;
  }

  return `Extra bags ${charge.firstPiece} to ${charge.lastPiece} ${price} each`;
};

const unique = (values: string[]): string[] => [...new Set(values)];

/** The lines one slice carries for one passenger. */
const sliceLines = (
  segmentReferences: Set<string>,
  allowances: readonly Allowance[],
  charges: readonly SegmentDetailBaggageCharge[]
): LuggageLine[] => {
  const carryOn = allowances.filter(
    (bag) =>
      bag.type === "CARRY_ON" && segmentReferences.has(bag.segmentReference)
  );

  const checked = allowances.filter(
    (bag) =>
      bag.type === "CHECKED" && segmentReferences.has(bag.segmentReference)
  );

  const extra = charges
    .filter(
      (charge) =>
        charge.type === "CHECKED" &&
        charge.segmentReferences.some((reference) =>
          segmentReferences.has(reference)
        )
    )
    .sort((a, b) => a.firstPiece - b.firstPiece);

  const lines: LuggageLine[] = [];

  if (carryOn.length) {
    lines.push({
      kind: "carryOn",
      label: "Carry-on",
      values: unique(carryOn.map(allowanceText)),
    });
  }

  lines.push({
    kind: "checked",
    label: "Checked",
    values: checked.length
      ? unique(checked.map(allowanceText))
      : ["Not reported by the airline"],
  });

  if (extra.length) {
    const limits = unique(
      extra.flatMap((charge) => {
        const text = limitsText(charge.weight, charge.size, true);

        return text ? [capitalize(text)] : [];
      })
    );

    lines.push({
      kind: "extra",
      label: "Extra bags",
      values: [
        ...unique(extra.map(chargeText)),
        ...(limits.length === 1 ? limits : []),
      ],
    });
  }

  return lines;
};

/**
 * What one slice carries, by passenger. Airlines file each kind on its own: an
 * infant often has no carry-on and pays less for an extra bag. Passengers who
 * carry the same read as one, unnamed when that is everyone.
 */
export const passengerLuggage = (
  segmentReferences: Set<string>,
  allowances: readonly Allowance[],
  charges: readonly SegmentDetailBaggageCharge[]
): PassengerLuggage[] => {
  const same = new Map<string, { kinds: string[]; lines: LuggageLine[] }>();

  for (const passenger of unique(
    allowances.map((bag) => bag.passengerReference)
  )) {
    const lines = sliceLines(
      segmentReferences,
      allowances.filter((bag) => bag.passengerReference === passenger),
      charges.filter((charge) => charge.passengerReference === passenger)
    );

    const key = JSON.stringify(lines);
    const group = same.get(key) ?? { kinds: [], lines };
    // "adult-1" → "adult".
    group.kinds.push(passenger.split("-")[0] ?? passenger);
    same.set(key, group);
  }

  return [...same.values()].map(({ kinds, lines }) =>
    same.size === 1
      ? { lines }
      : {
          lines,
          passengers: capitalize(
            new Intl.ListFormat("en-US").format(unique(kinds))
          ),
        }
  );
};

/**
 * The fare's luggage, the way an advisor reads it: carry-on, checked bags and
 * what extra bags cost. Flights that carry the same are said once; a slice
 * that differs (a return in another cabin, extra bags priced per direction)
 * gets its own group.
 */
export const luggageGroups = (
  offer: FlightOffer | null,
  allowances: readonly Allowance[],
  charges: readonly SegmentDetailBaggageCharge[]
): LuggageGroup[] => {
  if (!(offer && allowances.length > 0)) {
    return [];
  }

  const flightType = getInferredFlightType(offer.slices);

  return sameFlightsOnce(
    offer.slices.map((slice, index) => {
      const first = slice.segments[0];
      const last = slice.segments.at(-1) ?? first;

      return {
        byPassenger: passengerLuggage(
          new Set(slice.segments.map((segment) => segment.segmentReference)),
          allowances,
          charges
        ),
        title: `${offerSliceLabel(flightType, index)} · ${first.departure.airport.iataCode} → ${last.arrival.airport.iataCode}`,
      };
    })
  );
};

const sameFlightsOnce = (groups: LuggageGroup[]): LuggageGroup[] => {
  const same = groups.every(
    (group) =>
      JSON.stringify(group.byPassenger) ===
      JSON.stringify(groups[0].byPassenger)
  );

  return same ? [{ byPassenger: groups[0]?.byPassenger ?? [] }] : groups;
};

/** Legs quoted before the provider's reference was kept have their own id. */
const legReference = (leg: FlightItinerary): string =>
  leg.providerSegmentReference ?? leg.legId ?? leg.departingAt;

/**
 * A flight on an itinerary, read the way `luggageGroups` reads a live fare.
 * Each leg stores its own bags. Manual flights have none, and flights quoted
 * before extra bags were kept show the allowances alone.
 */
export const storedLuggageGroups = ({
  baggageCharges,
  flightType,
  inbound,
  outbound,
}: Pick<
  SegmentDetailFlight,
  "baggageCharges" | "flightType" | "inbound" | "outbound"
>): LuggageGroup[] => {
  const slices = [outbound ?? [], inbound ?? []];

  const allowances = slices
    .flat()
    .flatMap((leg) =>
      (leg.baggage ?? [])
        .filter((bag) => bag.status !== "NOT_SUPPORTED")
        .map((bag) => ({ ...bag, segmentReference: legReference(leg) }))
    );

  if (allowances.length === 0) {
    return [];
  }

  const labels = itineraryLegLabels(slices[0], slices[1], flightType);

  return sameFlightsOnce(
    slices.flatMap((legs, index) =>
      legs.length === 0
        ? []
        : [
            {
              byPassenger: passengerLuggage(
                new Set(legs.map(legReference)),
                allowances,
                baggageCharges ?? []
              ),
              title: `${labels[index]} · ${legs[0].origin.iataCode} → ${legs.at(-1)?.destination.iataCode}`,
            },
          ]
    )
  );
};
