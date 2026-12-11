import type { ReactNode } from "react";
import styled from "styled-components";

import { hasTime } from "../itinerary/per-days";
import { formatCurrency, Icon, Spinner } from "../kit";
import { mappablePoints, SegmentPointsMap } from "../map/RouteEndsMap";
import PhotoBanner from "../shared/components/PhotoBanner";
import { formatItineraryDate } from "../shared/utils";
import type { SegmentDetailActivity } from "../types";
import { languageNames } from "./languages";

type Place = SegmentDetailActivity["pickupLocation"];

const duration = (text?: string, minutes?: number): string | null => {
  if (text) {
    return text;
  }

  return minutes ? `${minutes} minutes` : null;
};

const mapsLink = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/** The line to hand a driver: the provider's address, else what we know. */
const addressOf = (place: Place): string | undefined =>
  place?.fullAddress ||
  place?.address ||
  [place?.city, place?.state].filter(Boolean).join(", ") ||
  place?.name ||
  undefined;

interface Props {
  activity?: SegmentDetailActivity;
  /** Booking status, references and travelers once it's bought. */
  booking?: ReactNode;
  /** The advisor's dates and meeting-point fields on an itinerary. */
  editor?: ReactNode;
  /** The advisor's insights and files. */
  insights?: ReactNode;
  isLoading?: boolean;
  /**
   * "panel" is the search and itinerary drawers: photos, the name, a padded
   * body and the total. "modules" is a block of the itinerary page's segment,
   * whose own header already shows the photos, the name and the price.
   */
  layout?: "panel" | "modules";
  /**
   * Replaces the meeting-point map under "How to get there"; `null` drops the
   * section. Left out, the shared map pins the place and both endpoints.
   */
  locationMap?: ReactNode;
  /** The host's public Mapbox token, for the segment's maps. */
  mapboxToken: string;
  /** The panel, off: a tour without photos starts at its name. */
  photoPlaceholder?: boolean;
  /**
   * Beside the name in the panel — a search's heart. Left out wherever the
   * tour is already part of a trip.
   */
  titleAction?: ReactNode;
}

/**
 * THE activity detail — search results, the advisor's itinerary, the
 * traveler's trip and the public page all read a tour through this one view.
 *
 * A Viator tour carries a timeline, a rating, inclusions, languages, group
 * size and its own cancellation terms; a manually created one carries a title
 * and maybe a place. Every block renders only when its data is there, so both
 * end up looking deliberate rather than broken.
 */
export default function ActivityDetail({
  activity,
  booking,
  editor,
  insights,
  isLoading,
  layout = "panel",
  locationMap,
  mapboxToken,
  photoPlaceholder = true,
  titleAction,
}: Props) {
  if (isLoading) {
    return (
      <Styles className="activity-detail panel">
        <div id="loader-wrapper">
          <Spinner size={28} />
        </div>
      </Styles>
    );
  }

  const photos = (activity?.images ?? [])
    .map((image) => image.url)
    .filter((url): url is string => Boolean(url));

  const rating = Math.round(activity?.reviews?.averageRating ?? 0);
  const languages = languageNames(activity?.languages);

  const totalDuration = duration(
    activity?.durationText,
    activity?.durationMinutes
  );

  const steps = activity?.itinerarySteps ?? [];

  const stepPoints = steps.map((step, index) => ({
    label: `${index + 1} · ${step.title}`,
    latitude: step.location?.latitude,
    longitude: step.location?.longitude,
  }));

  const pickup = activity?.pickupLocation;
  const dropoff = activity?.dropoffLocation;
  const pickupAddress = addressOf(pickup);
  const dropoffAddress = addressOf(dropoff);
  const policy = activity?.cancellationPolicy;

  const meetingPoints = [
    { ...activity?.location, label: "" },
    { ...pickup, label: "Pick up" },
    { ...dropoff, label: "Drop off" },
  ];

  const map =
    locationMap === undefined
      ? mappablePoints(meetingPoints).length > 0 && (
          <SegmentPointsMap
            addressLabel={addressOf(activity?.location ?? pickup)}
            icon="ticket"
            points={meetingPoints}
            token={mapboxToken}
          />
        )
      : locationMap;

  const stars =
    rating > 0 ? (
      <div className="stars">
        {Array.from({ length: rating }).map((_, index) => (
          <img
            alt=""
            key={`star-${index.toString()}`}
            src="/images/itinerary-builder/star.svg"
          />
        ))}

        {activity?.reviews?.totalReviews ? (
          <span className="t-xxs reviews">
            {activity.reviews.totalReviews} reviews
          </span>
        ) : null}
      </div>
    ) : null;

  // The itinerary page says when the tour starts, its time too when the
  // advisor set one, beside how long it lasts. The drawers keep the advisor's
  // own date fields; a search result has none.
  const start = activity?.startDateTime;

  const starts =
    layout === "modules" && start
      ? formatItineraryDate(hasTime(start) ? start : start.slice(0, 10))
      : null;

  const facts =
    starts || totalDuration || languages || activity?.maxTravelersPerBooking ? (
      <div className="facts t-xs">
        {starts ? (
          <div>
            <Icon name="calendar" size={18} />
            <p>{starts}</p>
          </div>
        ) : null}

        {totalDuration ? (
          <div>
            <Icon name="clock" size={18} />
            <p>{totalDuration}</p>
          </div>
        ) : null}

        {languages ? (
          <div>
            <Icon name="speech" size={18} />
            <p>{languages}</p>
          </div>
        ) : null}

        {activity?.maxTravelersPerBooking ? (
          <div>
            <Icon name="people" size={18} />
            <p>
              Up to{" "}
              {activity.maxTravelersPerBooking === 1
                ? "1 person"
                : `${activity.maxTravelersPerBooking} people`}
            </p>
          </div>
        ) : null}
      </div>
    ) : null;

  const sections = (
    <>
      {/* The itinerary page renders the details in its shared block. */}
      {layout === "panel" && activity?.details ? (
        <p className="details t-xs">{activity.details}</p>
      ) : null}

      {activity?.inclusions?.length || activity?.exclusions?.length ? (
        <div className="lists">
          {activity?.inclusions?.length ? (
            <div className="list">
              <h3 className="t-s">What's included</h3>

              {activity.inclusions.map((item) => (
                <p className="included t-xxs" key={item}>
                  <Icon misc name="misc-check" size={10} />
                  {item}
                </p>
              ))}
            </div>
          ) : null}

          {activity?.exclusions?.length ? (
            <div className="list">
              <h3 className="t-s">Not included</h3>

              {activity.exclusions.map((item) => (
                <p className="excluded t-xxs" key={item}>
                  <Icon misc name="misc-cancel" size={8} />
                  {item}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {steps.length > 0 ? (
        <div className="itinerary">
          <h3 className="t-s">Itinerary</h3>

          {/* Viator ties most steps to a place — every located step gets a
              numbered pin so the day's route reads at a glance. */}
          {mappablePoints(stepPoints).length > 0 ? (
            <div className="steps-map">
              <SegmentPointsMap
                icon="activity"
                points={stepPoints}
                token={mapboxToken}
              />
            </div>
          ) : null}

          <ol>
            {steps.map((step, index) => (
              <li key={`${step.title}-${index.toString()}`}>
                <span className="number t-xxxs">{index + 1}</span>

                <div>
                  <p className="t-xs title">{step.title}</p>

                  {step.description ? (
                    <p className="t-xxs">{step.description}</p>
                  ) : null}

                  {duration(step.durationText, step.durationMinutes) ? (
                    <p className="step-duration t-xxs">
                      <Icon name="clock" size={12} />
                      {duration(step.durationText, step.durationMinutes)}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {pickup || dropoff ? (
        <div className="endpoints">
          {pickup ? (
            <div>
              <h3 className="t-s">Pick up</h3>
              {pickup.name && pickup.name !== pickupAddress ? (
                <p className="t-xs">{pickup.name}</p>
              ) : null}

              {pickupAddress ? (
                <a
                  className="address t-xxs"
                  href={mapsLink(pickupAddress)}
                  rel="noopener"
                  target="_blank"
                >
                  {pickupAddress}
                </a>
              ) : null}

              {activity?.pickupInstructions ? (
                <p className="instructions t-xxs">
                  {activity.pickupInstructions}
                </p>
              ) : null}
            </div>
          ) : null}

          {dropoff ? (
            <div>
              <h3 className="t-s">Drop off</h3>
              {dropoff.name && dropoff.name !== dropoffAddress ? (
                <p className="t-xs">{dropoff.name}</p>
              ) : null}

              {dropoffAddress ? (
                <a
                  className="address t-xxs"
                  href={mapsLink(dropoffAddress)}
                  rel="noopener"
                  target="_blank"
                >
                  {dropoffAddress}
                </a>
              ) : null}

              {activity?.dropoffInstructions ? (
                <p className="instructions t-xxs">
                  {activity.dropoffInstructions}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {map ? (
        <div className="how-to-get-there">
          <h3 className="t-s">How to get there</h3>
          {map}
        </div>
      ) : null}

      {policy ? (
        <div className="policy">
          <h3 className="t-s">Cancellation policy</h3>

          <p className="t-xxs">
            {policy.isCancellable
              ? (policy.freeDeadline ?? "Free cancellation.")
              : "This booking can't be cancelled."}
          </p>

          {policy.cancelIfBadWeather ? (
            <p className="t-xxs">May be cancelled due to bad weather.</p>
          ) : null}
        </div>
      ) : null}

      {activity?.additionalInfo?.length ? (
        <div className="notes">
          <h3 className="t-s">Good to know</h3>

          {activity.additionalInfo.map((note) => (
            <p className="t-xxs" key={note}>
              {note}
            </p>
          ))}
        </div>
      ) : null}

      {editor}
      {booking}
      {insights}
    </>
  );

  if (layout === "modules") {
    return (
      <Styles className="activity-detail modules">
        {stars}
        {facts}
        {sections}
      </Styles>
    );
  }

  const address = addressOf(activity?.location ?? pickup);
  const cover = photos.length > 0 || photoPlaceholder;

  return (
    <Styles
      className={
        cover ? "activity-detail panel" : "activity-detail panel no-cover"
      }
    >
      {photos.length > 0 ? (
        <PhotoBanner height={320} photos={photos} />
      ) : cover ? (
        <div className="photo-placeholder ui-image-placeholder" />
      ) : null}

      <div className="body">
        <div className="heading">
          <div className="top">
            {titleAction ? (
              <div className="title-row">
                <h2 className="t-m">{activity?.title}</h2>
                {titleAction}
              </div>
            ) : (
              <h2 className="t-m">{activity?.title}</h2>
            )}
            {address ? <p className="t-xs">{address}</p> : null}
            {stars}
          </div>

          {facts}
        </div>

        {sections}

        <div className="summary">
          <h3 className="t-s">Summary</h3>

          {/* Viator and the manual form both store the price in cents of the
              segment's own currency — never assume dollars. */}
          <div className="t-xs">
            <b>Total (Approx.)</b>
            <b>
              {formatCurrency(
                activity?.price ?? 0,
                activity?.currency || "USD"
              )}
            </b>
          </div>
        </div>
      </div>
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  h3.t-s {
    margin: 0;
  }

  /* The drawers: full-bleed photos over a padded column. */
  &.panel {
    #loader-wrapper {
      width: 100%;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bgSoft);
    }

    .photo-placeholder {
      height: 320px;
    }

    .body {
      padding: 40px 40px 80px;
      display: flex;
      flex-direction: column;
      gap: 40px;
    }

    .heading .top {
      margin-bottom: 24px;

      /* The room is for the facts strip under it; without one the body's
         gap is the whole space. */
      &:last-child {
        margin-bottom: 0;
      }

      h2 {
        margin-bottom: 8px;
      }

      /* HotelOfferDetail's title row: on the page, not a photo, the heart
         is an outlined circle instead of the floating one. */
      .title-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;

        /* The bare heart, centred on the name's first 40px line. */
        .favorite-button {
          margin-top: 4px;
        }
      }

      p {
        color: var(--textNormal);
      }

      .stars {
        margin-top: 16px;
      }
    }

    /* Without a photo, the name sits where the drawer's close button
       floats. */
    &.no-cover .heading .top > h2 {
      padding-right: 40px;
    }

    h3.t-s {
      margin-bottom: 32px;
    }

    /* These stack their lines 8px apart — 24 + 8 keeps the drawers' 32. */
    .list,
    .endpoints > div,
    .policy,
    .notes {
      h3.t-s {
        margin-bottom: 24px;
      }
    }

    .details {
      color: var(--textNormal);
    }

    .summary > div {
      display: flex;
      justify-content: space-between;
    }
  }

  /* A block of the itinerary page's segment, between its header and the
     shared blocks. */
  &.modules {
    display: flex;
    flex-direction: column;
    gap: 48px;

    /* A manually created activity has none of the provider blocks (rating,
       facts, timeline), so its first section lands hard against the banner
       photo — the 48px that separates the blocks only sits BETWEEN them. */
    > :first-child {
      padding-top: 16px;
    }

    h3.t-s {
      margin-bottom: 24px;
    }
  }

  .stars {
    display: flex;
    align-items: center;
    gap: 5px;

    .reviews {
      margin-left: 8px;
      color: var(--textNormal);
    }
  }

  /* Evenly divided, ruled above and below. */
  .facts {
    display: flex;
    flex-wrap: wrap;
    padding-block: 16px;
    border-block: 1px solid var(--borderSoft);

    > div {
      flex: 1;
      min-width: 160px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    p {
      margin: 0;
    }
  }

  .lists {
    display: flex;
    gap: 24px;

    .list {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    p {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin: 0;
    }

    .included .ui-icon {
      color: var(--positive500);
      margin-top: 4px;
    }

    .excluded .ui-icon {
      color: var(--textSoft);
      margin-top: 5px;
    }
  }

  .steps-map {
    margin-bottom: 24px;
  }

  /* The provider's own timeline: a numbered spine down the left. */
  .itinerary ol {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 0;
    margin: 0;

    li {
      display: flex;
      gap: 16px;
      position: relative;

      &:not(:last-child)::before {
        content: "";
        width: 1px;
        position: absolute;
        top: 28px;
        bottom: -24px;
        left: 11px;
        background: var(--borderMedium);
      }

      > div {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      p {
        margin: 0;
      }

      .title {
        font-weight: 600;
      }
    }

    .number {
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      border-radius: 50%;
      border: 1px solid var(--borderMedium);
      background: var(--bgPrimary);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1;
    }

    .step-duration {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--textNormal);
    }
  }

  .endpoints {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;

    > div {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    p {
      margin: 0;
    }

    .address {
      border-bottom: 1px solid var(--highlight);
      align-self: flex-start;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .instructions {
      color: var(--textNormal);
    }
  }

  .policy,
  .notes {
    display: flex;
    flex-direction: column;
    gap: 8px;

    p {
      margin: 0;
      color: var(--textNormal);
    }
  }

  @media (max-width: 600px) {
    .lists,
    .endpoints {
      flex-direction: column;
    }
  }
`;
