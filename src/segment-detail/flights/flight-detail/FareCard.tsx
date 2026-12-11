import type { ReactNode } from "react";
import { useState } from "react";
import styled from "styled-components";

import { formatMinor, Icon } from "../../kit";
import { titleCase } from "../flight-labels";
import { sentence } from "./luggage-lines";

export interface FareFeature {
  included: boolean;
  label: string;
}

/** How many features a card lists before "See more". */
const FEATURES_SHOWN = 5;

/**
 * A fare's benefits as the card lists them: what's included first, and a
 * benefit sold separately says so. Search reads them off the offer's fare
 * options; a booked flight off the brand features it was quoted in.
 */
export const fareFeatures = (
  benefits: readonly {
    label: string;
    status: "CHARGEABLE" | "INCLUDED" | "NOT_OFFERED";
  }[]
): FareFeature[] =>
  benefits
    .map((benefit) => ({
      included: benefit.status === "INCLUDED",
      // Airlines file their benefits in capitals.
      label:
        sentence(benefit.label) +
        (benefit.status === "CHARGEABLE" ? " (Paid)" : ""),
    }))
    .sort((a, b) => (a.included === b.included ? 0 : a.included ? -1 : 1));

/** A tick for what the fare includes, a cross for what it doesn't. */
export const FareFeatureList = ({
  features,
}: {
  features: readonly FareFeature[];
}) => (
  <FeatureStyles>
    {features.map((feature, index) => (
      <li key={`${feature.label}-${index}`}>
        <figure className={feature.included ? "included" : "not-included"}>
          <Icon misc name={feature.included ? "misc-check" : "misc-cancel"} />
        </figure>
        <p className="t-xxs">{feature.label}</p>
      </li>
    ))}
  </FeatureStyles>
);

/**
 * THE fare card: its name and price, the first few benefits with "See
 * more", and whatever the host puts under them — search's Select button, or
 * nothing on a flight that's already chosen. A host that shows several
 * cards side by side can expand them together.
 */
export default function FareCard({
  action,
  amount,
  currency,
  expanded,
  features,
  name,
  onToggleExpanded,
  selected = false,
}: {
  /** Under the benefits: search's Select button. */
  action?: ReactNode;
  /** The fare's total; a stored flight without one shows no price. */
  amount?: number | null;
  currency: string;
  /** Controlled "See more", for cards that expand together. */
  expanded?: boolean;
  features: readonly FareFeature[];
  name: string;
  onToggleExpanded?: () => void;
  selected?: boolean;
}) {
  const [ownExpanded, setOwnExpanded] = useState(false);
  const open = expanded ?? ownExpanded;
  const toggle = onToggleExpanded ?? (() => setOwnExpanded((value) => !value));

  return (
    <Styles className={selected ? "fare selected" : "fare"}>
      <div className="header">
        <p className="t-s">{titleCase(name)}</p>
        {typeof amount === "number" ? (
          <p className="t-xs">
            <b>{formatMinor(amount, currency)}</b>
          </p>
        ) : null}
      </div>

      <div className="features">
        <FareFeatureList
          features={open ? features : features.slice(0, FEATURES_SHOWN)}
        />

        {features.length > FEATURES_SHOWN ? (
          <button className="t-xxs see-more" onClick={toggle} type="button">
            See {open ? "less" : "more"}
          </button>
        ) : null}
      </div>

      {action}
    </Styles>
  );
}

const FeatureStyles = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;

  li {
    display: flex;
    gap: 12px;
  }

  figure {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    &.included {
      background: var(--bgPositive);
      color: var(--textPositive);
    }

    &.not-included {
      background: var(--bgNegative);
      color: var(--textNegative);
    }
  }
`;

const Styles = styled.div`
  flex-shrink: 0;
  width: 274px;
  border-radius: 20px;
  border: 1px solid var(--borderSoft);
  display: flex;
  flex-direction: column;

  &.selected {
    box-shadow: inset 0 0 0 4px var(--borderSoft);
  }

  .header {
    padding: 20px 20px 12px;
    border-bottom: 1px solid var(--borderSoft);

    .t-s {
      margin-bottom: 8px;
    }
  }

  .features {
    padding: 20px 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    flex-grow: 1;
  }

  .see-more {
    align-self: flex-start;
    margin-left: 32px;
    padding: 0;
    border: 0;
    border-bottom: 1px solid var(--highlight);
    background: none;
    color: var(--highlight);
    cursor: pointer;
  }

  .ui-button {
    width: calc(100% - 24px);
    margin: 0 12px 12px;
  }
`;
