import dayjs from "dayjs";
import type { ReactNode } from "react";
import styled from "styled-components";

import { formatMinor, DateInputV2, Separator, TextInput } from "../../../kit";
import { supplierCommissionState } from "../../../lodging/supplier-commission";
import { SegmentPointsMap } from "../../../map/RouteEndsMap";
import PhotoBanner from "../../../shared/components/PhotoBanner";
import {
  COMMISSION_NOT_STATED,
  GROSS_COMMISSION,
} from "../../../shared/components/ShortCommission";
import type { SegmentDetailLodging } from "../../../types";
import { formatLocation } from "../format-location";
import type { AdvisorBlocks } from "../ItinerarySegmentDetail";
import ItineraryAddress from "../modules/Address";
import ItineraryStartEndDate from "../modules/StartEndDate";
import BookedRooms, { bookedRoomGroups } from "./BookedRooms";
import HotelPropertyHeader from "./HotelPropertyHeader";

interface Props {
  /** Edit mode: `editor` is the description editor. */
  advisor?: AdvisorBlocks;
  /** Edit mode: the advisor's earning row under the rooms. */
  commissionLabel: string;
  /** Read mode: the host's map in "How to get there". */
  locationMap?: ReactNode;
  /** The host's public Mapbox token, for the segment's maps. */
  mapboxToken: string;
  mode: "edit" | "read";
  /** Edit mode, off: a stay without photos starts at its name. */
  placeholder?: boolean;
  segment: SegmentDetailLodging;
}

/**
 * A booked stay. Read: a block of the traveler's trip — the property, a line
 * per room, the dates and how to get there. Edit: the advisor's panel —
 * photos, the property with its editable description, the stay and each
 * room's terms, then the booking card, the map and their insights.
 */
export default function LodgingItinerary({
  advisor,
  commissionLabel,
  locationMap,
  mapboxToken,
  mode,
  placeholder = true,
  segment,
}: Props) {
  const rooms = segment.lodge?.rooms ?? [];

  if (mode === "read") {
    return (
      <ReadStyles className="segment-modules">
        <HotelPropertyHeader
          amenities={segment.amenities}
          description={segment.details}
          name={segment.lodge?.name}
          stars={segment.lodge?.stars}
        />

        {rooms.length > 0 ? (
          <BookedRooms density="compact" rooms={rooms} />
        ) : null}

        <ItineraryStartEndDate
          endDate={segment.checkoutDate}
          label="Check in / Check out"
          startDate={segment.checkinDate}
        />

        {segment.location ? (
          <div className="direction">
            <h3 className="t-s">How to get there</h3>

            {/* The map carries its own address link and street view, so the
                bare address only repeats it. */}
            {locationMap ?? <ItineraryAddress location={segment.location} />}
          </div>
        ) : null}
      </ReadStyles>
    );
  }

  const photos = (segment.images ?? [])
    .map((image) => image.url)
    .filter((url): url is string => Boolean(url));

  const address = formatLocation(segment.location);

  const guests = rooms.reduce(
    (total, room) => total + (room.adults ?? 0) + (room.children ?? 0),
    0
  );

  // Nights count calendar days: check-in at 3 PM and check-out at 11 AM two
  // days later are two nights, not one day and twenty hours.
  const nights = Math.max(
    dayjs(segment.checkoutDate?.slice(0, 10)).diff(
      dayjs(segment.checkinDate?.slice(0, 10)),
      "day"
    ) || 1,
    1
  );

  // One card holding every room carries the stay's price itself; rooms of
  // different kinds can't split it, so it stays a total of its own.
  const priceOnCard = bookedRoomGroups(rooms).length === 1;
  // Only the agency's advisors and admins and Nicer staff are sent it.
  const commercial = segment.commercialSnapshot;
  const earning = commercial?.expectedAdvisorEarning;
  const supplier = commercial?.expectedSupplierCommission;

  const cover = photos.length > 0 || placeholder;

  return (
    <EditStyles className={cover ? undefined : "no-cover"}>
      {photos.length > 0 ? (
        <PhotoBanner height={320} imageKind="lodging" photos={photos} />
      ) : cover ? (
        <div id="cover-placeholder" />
      ) : null}

      <div id="content">
        <HotelPropertyHeader
          address={address}
          amenities={segment.amenities}
          descriptionEditor={advisor?.editor}
          name={segment.title || segment.lodge?.name}
          stars={segment.lodge?.stars}
        />

        <Separator orientation="horizontal" />

        <section id="rooms">
          <h2 className="t-xs">Rooms</h2>

          <div id="searchbar">
            <div id="dates">
              <DateInputV2
                disabled
                setCalendarVisible={() => undefined}
                value={segment.checkinDate}
              />
              <DateInputV2
                disabled
                setCalendarVisible={() => undefined}
                value={segment.checkoutDate}
              />
            </div>
            <TextInput
              disabled
              icon="people"
              value={`${rooms.length || 1} room${rooms.length === 1 ? "" : "s"}, ${guests || 1} guest${guests === 1 ? "" : "s"}`}
            />
          </div>

          {segment.price && !priceOnCard ? (
            <div id="stay-summary">
              <div>
                <p className="t-xxs">Total</p>
                <strong className="t-s">
                  {formatMinor(segment.price, segment.currency ?? "USD")}
                </strong>
              </div>

              {/*
                No nightly-rate row. `segment.rate` starts life as
                `breakdown.averageNightlyRate`, but the read path
                (`trip-itinerary/lib/process-rates.ts`) overwrites it with a
                bare FX ratio for every non-USD segment, so the value reaching
                this panel is only a nightly rate when the currency happens to
                be USD. Restoring the row needs a backend fix first.
              */}
            </div>
          ) : null}

          {rooms.length > 0 ? (
            <BookedRooms
              density="detailed"
              rooms={rooms}
              stay={{
                currency: segment.currency,
                nights,
                priceMinor: segment.price,
              }}
            />
          ) : (
            <p className="t-xxs empty-room">Room details are unavailable.</p>
          )}

          {/* The flight summary's earning row, under the stay's price: the
              earning when one is set; otherwise the supplier's commission
              as the hotel stated it, not stated, or 0. */}
          {commercial ? (
            <div id="commission">
              {earning && earning.amountMinor > 0 ? (
                <>
                  <p className="t-xs">{commissionLabel}</p>
                  <p className="t-xs">
                    {formatMinor(earning.amountMinor, earning.currency)}
                  </p>
                </>
              ) : supplierCommissionState(commercial) === "TO_BE_ENTERED" ? (
                <p className="t-xs">{COMMISSION_NOT_STATED}</p>
              ) : (
                <>
                  <p className="t-xs">{GROSS_COMMISSION}</p>
                  <p className="t-xs">
                    {formatMinor(
                      supplier?.amountMinor ?? 0,
                      supplier?.currency ?? segment.currency ?? "USD"
                    )}
                  </p>
                </>
              )}
            </div>
          ) : null}
        </section>

        {advisor?.booking}

        {/* Last section on every segment detail, same name everywhere. */}
        <section id="how-to-get-there">
          <h2 className="t-s">How to get there</h2>

          <SegmentPointsMap
            addressLabel={address}
            icon="bed-double"
            points={[{ ...segment.location, label: "" }]}
            token={mapboxToken}
          />
        </section>

        {advisor?.insights}
      </div>
    </EditStyles>
  );
}

const ReadStyles = styled.div`
  .property {
    padding-top: 16px;
  }
`;

const EditStyles = styled.div`
  min-height: 100%;

  #cover-placeholder {
    height: 320px;
    background: var(--bgSoft)
      url("/images/itinerary-builder/lodgings/placeholder.png") center / cover;
  }

  #content {
    padding: 40px 40px 160px;
    display: flex;
    flex-direction: column;
    gap: 40px;
  }

  /* Without a photo, the name sits where the drawer's close button floats. */
  &.no-cover .lodging-name {
    padding-right: 40px;
  }

  #rooms {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  #searchbar {
    padding: 7px;
    display: flex;
    gap: 8px;
    border: 1px solid var(--borderSoft);
    border-radius: 16px;
    background: var(--bgSoft);

    > * {
      flex: 1;
      min-width: 0;
    }
  }

  #dates {
    display: flex;

    .ui-date-input {
      flex: 1;

      &:first-child input {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }

      &:last-child input {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
      }
    }
  }

  #stay-summary {
    padding: 16px 20px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    border: 1px solid var(--borderSoft);
    border-radius: 12px;
    background: var(--bgPrimary);

    p {
      margin-bottom: 4px;
      color: var(--textNormal);
    }
  }

  .empty-room {
    padding: 24px;
    text-align: center;
    color: var(--textNormal);
  }

  #commission {
    display: flex;
    justify-content: space-between;
    color: var(--textWarning);
  }

  #how-to-get-there {
    display: flex;
    flex-direction: column;
    gap: 16px;
    /* Air before the insights editor below — the map's links used to sit
       right against its toolbar. */
    margin-bottom: 24px;

    h2 {
      margin: 0;
    }
  }

  @media (max-width: 640px) {
    #content {
      padding: 32px 24px 140px;
    }

    #searchbar,
    #stay-summary {
      flex-direction: column;
      align-items: stretch;
    }
  }
`;
