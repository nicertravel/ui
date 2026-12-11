import styled from "styled-components";

import { Icon } from "../../kit";
import type {
  SegmentDetailBaggageCharge,
  SegmentDetailFlightOffer as FlightOffer,
  SegmentDetailFareOption,
} from "../../types";
import { luggageGroups } from "./luggage-lines";
import type { LuggageGroup } from "./luggage-lines";

/** The selected fare's luggage in the search detail. */
export default function FareLuggage({
  allowances,
  charges,
  offer,
}: {
  allowances?: SegmentDetailFareOption["baggage"];
  charges?: readonly SegmentDetailBaggageCharge[];
  offer: FlightOffer | null;
}) {
  return (
    <LuggageSection
      groups={luggageGroups(offer, allowances ?? [], charges ?? [])}
    />
  );
}

/**
 * A flight's luggage, live or on an itinerary: carry-on, checked bags with
 * their weight and size, and what extra bags cost, per passenger. A slice or a
 * kind of passenger with different luggage gets its own group.
 */
export function LuggageSection({ groups }: { groups: LuggageGroup[] }) {
  return (
    <Styles id="luggage">
      <h2 className="t-s">
        Luggage
        {groups.length > 0 ? (
          <span className="per-passenger"> (per passenger)</span>
        ) : null}
      </h2>
      {groups.length === 0 ? (
        <p className="t-xxs empty">
          The airline did not report baggage allowances for this fare.
        </p>
      ) : (
        groups.map((group) => (
          <div
            className={group.title ? "group titled" : "group"}
            key={group.title ?? "every-flight"}
          >
            {group.title ? <p className="title t-xs">{group.title}</p> : null}
            {group.byPassenger.map(({ lines, passengers }) => (
              <div key={passengers ?? "every-passenger"}>
                {passengers ? (
                  <p className="passengers t-xs">{passengers}</p>
                ) : null}
                {lines.map((line) => (
                  <div className="line t-xs" key={line.kind}>
                    {line.kind === "extra" ? (
                      <span />
                    ) : (
                      <Icon
                        name={line.kind === "checked" ? "baggage" : "carry-on"}
                        size={18}
                      />
                    )}
                    <span className="label">{line.label}</span>
                    <div>
                      {line.values.map((value) => (
                        <p key={value}>{value}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))
      )}
    </Styles>
  );
}

const Styles = styled.section`
  h2 {
    margin-bottom: 16px;

    .per-passenger {
      color: var(--textSoft);
      font-weight: 400;
    }
  }

  /* Nothing reported: soft text, as the fares' own empty line. */
  .empty {
    color: var(--textNormal);
  }

  .passengers {
    padding-top: 16px;
    color: var(--highlight);
  }

  .group + .group {
    margin-top: 24px;
  }

  .title {
    padding-bottom: 8px;
    border-bottom: 1px solid var(--borderSoft);
    color: var(--textNormal);
  }

  .line {
    display: grid;
    grid-template-columns: 20px 96px 1fr;
    align-items: start;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--borderSoft);

    .label {
      color: var(--textSoft);
    }

    div {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
  }

  .group:not(.titled) {
    border-top: 1px solid var(--borderSoft);
  }
`;
