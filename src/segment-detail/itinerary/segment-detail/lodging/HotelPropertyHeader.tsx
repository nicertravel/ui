import { useState } from "react";
import type { ReactNode } from "react";
import styled from "styled-components";

import { Icon } from "../../../kit";
import ItineraryAmenities from "../modules/Amenities";

/** Same threshold the purchase drawer uses before offering "Read more". */
const DESCRIPTION_CLAMP = 480;

interface Props {
  /** The address line — the advisor's drawer shows it; the trip page maps it. */
  address?: string;
  amenities?: string[] | null;
  /** Provider HTML. */
  description?: string | null;
  /** Replaces the description: the advisor edits it in place. */
  descriptionEditor?: ReactNode;
  name?: string | null;
  stars?: number | null;
}

/**
 * THE hotel property header for a booked stay — the name, its stars, what
 * the place is and what it has, in one block (as separate sections the gaps
 * between them read as three unrelated things).
 */
export default function HotelPropertyHeader({
  address,
  amenities,
  description,
  descriptionEditor,
  name,
  stars,
}: Props) {
  const [descriptionOpen, setDescriptionOpen] = useState(false);

  // Measured on the text, not the markup: the copy is provider HTML.
  const isLongDescription =
    (description ?? "").replace(/<[^>]*>/g, "").trim().length >
    DESCRIPTION_CLAMP;

  return (
    <Styles className="property">
      {name ? <h2 className="t-m lodging-name">{name}</h2> : null}

      {stars ? (
        <div aria-label={`${stars} star hotel`} className="stars">
          {Array.from({ length: stars }).map((_, index) => (
            <img
              alt=""
              aria-hidden="true"
              key={`star-${index.toString()}`}
              src="/images/itinerary-builder/star.svg"
            />
          ))}
        </div>
      ) : null}

      {address ? (
        <div className="address">
          <Icon name="location" size={16} />
          <p className="t-xxs">{address}</p>
        </div>
      ) : null}

      {descriptionEditor ??
        (description ? (
          <div className="description">
            <div
              className={descriptionOpen ? "copy t-xs" : "copy clamped t-xs"}
              dangerouslySetInnerHTML={{ __html: description }}
            />

            {/* Only when there is something left to read. */}
            {isLongDescription ? (
              <button
                className="read-more t-xxs"
                onClick={() => setDescriptionOpen((open) => !open)}
                type="button"
              >
                Read {descriptionOpen ? "less" : "more"}
              </button>
            ) : null}
          </div>
        ) : null)}

      {amenities?.length ? <ItineraryAmenities amenities={amenities} /> : null}
    </Styles>
  );
}

const Styles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  .lodging-name {
    margin: 0;
  }

  .stars {
    display: flex;
    gap: 5px;
  }

  .address {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--textNormal);
  }

  .description {
    display: flex;
    flex-direction: column;
    gap: 12px;
    line-height: 1.6;
    color: var(--textNormal);
  }

  /* Clamped by lines, not characters: the copy is provider HTML and cutting
     it by length can slice a tag in half. */
  .copy.clamped {
    display: -webkit-box;
    -webkit-line-clamp: 6;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .read-more {
    align-self: flex-start;
    padding: 0;
    border: none;
    border-bottom: 1px solid var(--textNormal);
    background: none;
    color: var(--textNormal);
    cursor: pointer;
  }
`;
