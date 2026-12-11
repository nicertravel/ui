import styled from "styled-components";

import {
  CarEndpoints,
  CarHeader,
  CarPlate,
  carSpecChips,
} from "../../car-rental/CarRentalParts";
import { formatMinor } from "../../kit";
import RouteEndsMap from "../../map/RouteEndsMap";
import { carCategoryLabel, formatDateTime } from "../../shared/utils";
import type { SegmentDetailCarRental } from "../../types";
import { formatLocation } from "./format-location";
import type { AdvisorBlocks } from "./ItinerarySegmentDetail";

const metadataNumber = (value: unknown): number => Number(value) || 0;

/**
 * A booked car rental in the advisor's drawer — the search detail's plate,
 * header and endpoints, read from the itinerary segment, then the advisor's
 * blocks (`editor` is the insurance section), the map and the total.
 */
export default function CarRentalPanel({
  advisor,
  mapboxToken,
  placeholder = true,
  segment,
}: {
  advisor?: AdvisorBlocks;
  /** The host's public Mapbox token, for the segment's maps. */
  mapboxToken: string;
  /** Off, a car without a photo starts at its name. */
  placeholder?: boolean;
  segment: SegmentDetailCarRental;
}) {
  const photo = segment.images?.find((image) => image.url)?.url;
  const title = segment.model || segment.title || "Car rental";
  const pickupAddress = formatLocation(segment.pickup);
  const dropoffAddress = formatLocation(segment.dropoff);
  // The specs the selection flow stores with the segment; absent on manual
  // segments.
  const metadata = segment.metadata ?? {};

  const details =
    segment.details &&
    segment.details !== title &&
    segment.details !== segment.title
      ? segment.details
      : "";

  const cover = Boolean(photo) || placeholder;

  return (
    <Styles className={cover ? undefined : "no-cover"}>
      {cover ? <CarPlate alt={title} url={photo} /> : null}

      <div className="content">
        <CarHeader
          category={segment.carType ? carCategoryLabel(segment.carType) : null}
          chips={carSpecChips({
            doors: metadataNumber(metadata.numberOfDoors),
            engine: segment.engine,
            fuel:
              typeof metadata.fuelType === "string" ? metadata.fuelType : null,
            largeBags: metadataNumber(metadata.cargoVolume),
            rentalDays: metadataNumber(metadata.rentalDays),
            seats: metadataNumber(metadata.seatingCapacity),
            smallBags: metadataNumber(metadata.luggageCapacity),
            transmission: segment.transmission,
          })}
          title={title}
        />

        <CarEndpoints
          dropoff={{
            address: dropoffAddress,
            name: segment.dropoff?.name,
            when: segment.endDateTime
              ? formatDateTime(segment.endDateTime)
              : null,
          }}
          pickup={{
            address: pickupAddress,
            name: segment.pickup?.name,
            when: segment.startDateTime
              ? formatDateTime(segment.startDateTime)
              : null,
          }}
        />

        {details ? <p className="details t-xs">{details}</p> : null}

        {advisor?.editor}
        {advisor?.booking}

        <section id="how-to-get-there">
          <h2 className="t-s">How to get there</h2>

          <RouteEndsMap
            addressLabel={pickupAddress || segment.pickup?.name}
            dropoff={segment.dropoff}
            pickup={segment.pickup}
            token={mapboxToken}
          />
        </section>

        {advisor?.insights}

        {segment.price ? (
          <div id="summary">
            <h2 className="t-s">Summary</h2>

            <div className="t-xs">
              <div>
                <b>Total</b>
                <b>{formatMinor(segment.price, segment.currency ?? "USD")}</b>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </Styles>
  );
}

const Styles = styled.div`
  min-height: 100%;

  .content {
    padding: 40px 40px 80px;
    display: flex;
    flex-direction: column;
    gap: 48px;
  }

  /* Without a photo, the name sits where the drawer's close button floats. */
  &.no-cover .content > :first-child h1 {
    padding-right: 40px;
  }

  .details {
    white-space: pre-wrap;
    color: var(--textNormal);
  }

  #how-to-get-there {
    display: flex;
    flex-direction: column;
    gap: 16px;

    h2 {
      margin: 0;
    }
  }

  #summary {
    h2 {
      margin-bottom: 32px;
    }

    > div {
      display: flex;
      flex-direction: column;
      gap: 16px;

      div {
        display: flex;
        justify-content: space-between;
      }
    }
  }

  @media (max-width: 640px) {
    .content {
      padding: 32px 24px 80px;
    }
  }
`;
