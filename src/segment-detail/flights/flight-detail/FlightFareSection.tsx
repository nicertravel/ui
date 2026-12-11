import styled from "styled-components";

import type {
  SegmentDetailFlightRules,
  SegmentDetailFlight,
} from "../../types";
import FareCard, { fareFeatures } from "./FareCard";
import { LuggageSection } from "./FareLuggage";
import { FareRulesSection } from "./FareRules";
import { storedLuggageGroups } from "./luggage-lines";

const RULE_LABELS = {
  ADVANCE_PURCHASE: "Advance purchase",
  CANCELLATION: "Cancellation",
  CHANGE: "Changes",
  MINIMUM_STAY: "Minimum stay",
  NO_SHOW: "No show",
  OTHER: "Fare rules",
} as const;

const CABIN_LABELS: Record<string, string> = {
  BUSINESS: "Business",
  ECONOMY: "Economy",
  FIRST: "First Class",
  PREMIUM_ECONOMY: "Premium Economy",
};

/**
 * A flight quoted before its rules were kept whole still has its policies:
 * what applies before departure, without the airline's notes.
 */
const rulesFromPolicies = (
  policies: SegmentDetailFlight["policies"]
): SegmentDetailFlightRules | null => {
  const rule = (kind: "CANCELLATION" | "CHANGE") => {
    const policy = policies?.find((item) => item.kind === kind);

    return {
      allowed: policy?.allowed ?? null,
      deadline: policy?.deadline ?? null,
      penalty:
        policy?.penalties.find((penalty) => penalty.amount)?.amount ?? null,
      summary: null,
    };
  };

  return policies?.some(
    ({ kind }) => kind === "CANCELLATION" || kind === "CHANGE"
  )
    ? { cancellation: rule("CANCELLATION"), change: rule("CHANGE") }
    : null;
};

/**
 * The fare a booked flight was quoted in, shown the way search shows a fare:
 * its card — the brand, the price and what it includes — then the rules and the
 * luggage in search's own sections. Manual flights carry none of it, and the
 * section stays out rather than faking one.
 */
export default function FlightFareSection({
  segment,
}: {
  segment: SegmentDetailFlight;
}) {
  const legs = [...(segment.outbound ?? []), ...(segment.inbound ?? [])];
  const brand = legs[0]?.brand;
  const features = segment.brandFeatures ?? [];
  const rules = segment.rules ?? rulesFromPolicies(segment.policies);
  const filedRules = segment.fareRules ?? [];
  const luggage = storedLuggageGroups(segment);

  if (!(
    brand ||
    features.length ||
    rules ||
    filedRules.length ||
    luggage.length
  )) {
    return null;
  }

  return (
    <Styles id="fare">
      {brand || features.length > 0 ? (
        <section>
          <h2 className="t-s">Fare</h2>
          <FareCard
            amount={segment.price}
            currency={segment.currency ?? "USD"}
            features={fareFeatures(
              features.map((feature) => ({
                label: feature.name,
                status: feature.availability,
              }))
            )}
            name={
              brand?.name ??
              (legs[0]?.cabin ? CABIN_LABELS[legs[0].cabin] : undefined) ??
              "Fare"
            }
            selected
          />
        </section>
      ) : null}

      {rules ? (
        <FareRulesSection
          fareBases={legs.flatMap((leg) =>
            leg.fareBasisCode ? [leg.fareBasisCode] : []
          )}
          passengers={segment.countTravelers ?? 1}
          rules={rules}
          ticketingDeadline={segment.ticketingDeadline}
        />
      ) : filedRules.length > 0 ? (
        <section className="rules">
          <h2 className="t-s">Changes and cancellation</h2>
          {filedRules.map((rule) => (
            <p className="t-xs" key={`${rule.category}-${rule.exactCopy}`}>
              <b>{RULE_LABELS[rule.category]}: </b>
              {rule.exactCopy}
            </p>
          ))}
        </section>
      ) : null}

      {luggage.length > 0 ? <LuggageSection groups={luggage} /> : null}
    </Styles>
  );
}

const Styles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 48px;

  h2 {
    margin: 0 0 16px;
  }

  .rules p {
    white-space: pre-line;
  }
`;
