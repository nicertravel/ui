import styled from "styled-components";

import type {
  SegmentDetailFlightOffer as FlightOffer,
  SegmentDetailFlightRules,
} from "../../types";
import { ruleVerdict } from "./rules";

type Rule = SegmentDetailFlightRules["change"];

const KINDS = [
  ["change", "Changes"],
  ["cancellation", "Cancellation"],
] as const;

const verdict = (rule: Rule): string =>
  ruleVerdict(rule.allowed, rule.penalty, rule.penaltyRange);

/** "Fri, Oct 30, 11:58 PM GMT-5": the deadline on the viewer's own clock. */
const deadlineLabel = (deadline: string): string =>
  new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    timeZoneName: "short",
    weekday: "short",
  }).format(new Date(deadline));

/** The selected fare's rules in the search detail. */
export default function FareRules({
  offer,
  rules,
}: {
  offer: FlightOffer | null;
  rules: SegmentDetailFlightRules;
}) {
  return (
    <FareRulesSection
      fareBases={(offer?.slices ?? []).flatMap((slice) =>
        slice.segments.flatMap((segment) =>
          segment.fare.fareBasisCode ? [segment.fare.fareBasisCode] : []
        )
      )}
      passengers={
        offer?.passengers.reduce((total, group) => total + group.count, 0) ?? 1
      }
      rules={rules}
      ticketingDeadline={offer?.ticketingDeadline}
    />
  );
}

/**
 * What changing or canceling a fare costs, live or on an itinerary, before
 * departure and, when the airline files it, after: one row per action, one
 * column per moment. The carrier's notes, the last moment to issue the ticket
 * and the fare basis close the section.
 */
export function FareRulesSection({
  fareBases: everyFareBasis,
  passengers,
  rules,
  ticketingDeadline,
}: {
  fareBases: string[];
  passengers: number;
  rules: SegmentDetailFlightRules;
  ticketingDeadline?: string | null;
}) {
  const after = rules.afterDeparture;

  const notes = [
    ...new Set(
      [rules.change, rules.cancellation, after?.change, after?.cancellation]
        .map((rule) => rule?.summary)
        .filter((note): note is string => Boolean(note))
    ),
  ];

  const fareBases = [...new Set(everyFareBasis)];

  return (
    <Styles>
      <h2 className="t-s">Changes and cancellation</h2>
      <div className={`grid t-xs${after ? " both" : ""}`} role="table">
        <div className="row head t-xxs" role="row">
          <span aria-label="Action" role="columnheader" />
          <span role="columnheader">Before departure</span>
          {after ? <span role="columnheader">After departure</span> : null}
        </div>
        {KINDS.map(([kind, label]) => (
          <div className="row" key={kind} role="row">
            <span className="label" role="rowheader">
              {label}
            </span>
            <span role="cell">{verdict(rules[kind])}</span>
            {after ? <span role="cell">{verdict(after[kind])}</span> : null}
          </div>
        ))}
      </div>
      {notes.length > 0 ||
      passengers > 1 ||
      ticketingDeadline ||
      fareBases.length > 0 ? (
        <div className="notes t-xxs">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
          {passengers > 1 ? (
            <p>Fees cover all {passengers} passengers.</p>
          ) : null}
          {ticketingDeadline ? (
            <p>Ticket by {deadlineLabel(ticketingDeadline)}.</p>
          ) : null}
          {fareBases.length > 0 ? (
            <p>Fare basis {fareBases.join(", ")}</p>
          ) : null}
        </div>
      ) : null}
    </Styles>
  );
}

const Styles = styled.section`
  h2 {
    margin-bottom: 16px;
  }

  .grid {
    border-top: 1px solid var(--borderSoft);

    .row {
      display: grid;
      grid-template-columns: 112px 1fr;
      gap: 16px;
      padding: 12px 0;
      border-bottom: 1px solid var(--borderSoft);

      &.head {
        padding: 8px 0;
        color: var(--textSoft);
      }

      .label {
        color: var(--textSoft);
      }
    }

    &.both .row {
      grid-template-columns: 112px 1fr 1fr;
    }
  }

  .notes {
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: var(--textSoft);
  }

  @media (max-width: 768px) {
    .grid .row {
      grid-template-columns: 96px 1fr;
      gap: 12px;
    }

    .grid.both .row {
      grid-template-columns: 96px 1fr 1fr;
    }
  }
`;
