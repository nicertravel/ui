import styled from "styled-components";

import { Icon } from "../../../kit";
import { formatItineraryDate } from "../../../shared/utils";

interface Props {
  endDate: string;
  label: string;
  startDate: string;
}

export default function StartEndDate({ label, startDate, endDate }: Props) {
  // "Check in / Check out", "Departure / Return" — the label already names
  // both ends, so each column takes its own half.
  const [startLabel, endLabel] = label.split("/").map((part) => part.trim());

  return (
    <Styles>
      <h3 className="t-s">{label}</h3>

      <div className="ends">
        <div>
          <p className="t-xxs end-label">
            <Icon misc name="misc-arrow-right" />
            {startLabel}
          </p>
          <p className="t-xs">{formatItineraryDate(startDate)}</p>
        </div>

        <div>
          <p className="t-xxs end-label">
            <Icon misc name="misc-arrow-left" />
            {endLabel || startLabel}
          </p>
          <p className="t-xs">{formatItineraryDate(endDate)}</p>
        </div>
      </div>
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  .ends {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;

    > div {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 14px 16px;
      border: 1px solid var(--borderSoft);
      border-radius: 12px;
    }

    p {
      margin: 0;
    }
  }

  .end-label {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--textNormal);
  }

  /* The two boxes stay side by side on every width — stacked they read as
     two unrelated cards, and the compact pair fits a phone fine. */
`;
