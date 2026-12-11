import clsx from "clsx";
import styled from "styled-components";

import { formatMinor, Icon } from "../../kit";
import type {
  SegmentDetailRoomDetails,
  SegmentDetailRoomOffer,
} from "../../types";
import { bedLabels } from "./bed-label";
import RoomRateItem from "./RoomRateItem";

type GroupRoom = SegmentDetailRoomDetails & { id: string };

/**
 * One rate of the room. Generic so the host's callbacks get back its own
 * product and room objects, not the kit's narrower view of them.
 */
type RoomRate<P extends SegmentDetailRoomOffer, R extends GroupRoom> = {
  product: P;
  room: R;
};

interface RoomGroupCardProps<
  P extends SegmentDetailRoomOffer,
  R extends GroupRoom,
> {
  /**
   * Rooms already booked, read from the itinerary: the hotels' placeholder
   * picture stands in for a photo the booking never kept, the guests are
   * the ones booked (not the room's capacity), and only the terms and price
   * it knows show.
   */
  booked?: boolean;
  companyName: string;
  disableSelection: boolean;
  duration: number;
  isExpanded: boolean;
  loadingRoomId: string | null;
  onQuantityChange: (
    roomId: string,
    product: P,
    room: R,
    delta: number
  ) => void;
  onToggleExpand: () => void;
  onViewMore: (room: R, product: P) => void;
  rates: RoomRate<P, R>[];
  roomName: string;
  selectedQuantities: Map<string, number>;
  viewer: "advisor" | "traveler";
}

export default function RoomGroupCard<
  P extends SegmentDetailRoomOffer,
  R extends GroupRoom,
>({
  booked = false,
  rates,
  roomName,
  companyName,
  duration,
  disableSelection,
  isExpanded,
  loadingRoomId,
  selectedQuantities,
  onToggleExpand,
  onQuantityChange,
  onViewMore,
  viewer,
}: RoomGroupCardProps<P, R>) {
  const firstRoom = rates[0].room;

  const sharedDescription = rates.every(
    ({ room }) => room.description === firstRoom.description
  )
    ? firstRoom.description
    : null;

  const lowestPrice = Math.min(
    ...rates.map(
      (r) => (r.product.convertedRate ?? r.product.rate)?.finalPrice || 0
    )
  );

  const currency = (rates[0].product.convertedRate ?? rates[0].product.rate)
    ?.currency;

  const priced = rates.some(
    (r) =>
      typeof (r.product.convertedRate ?? r.product.rate)?.finalPrice ===
      "number"
  );

  // Whichever the provider sends — Sabre names the beds, Smith the guests.
  const guests = firstRoom.occupancy?.maxOccupancy;
  const beds = bedLabels(firstRoom.bedTypes);

  return (
    <Styles>
      <div className="room-group-header">
        <div
          className={clsx("picture", {
            "photo-placeholder": booked && !firstRoom.images?.length,
            placeholder: !(booked || firstRoom.images?.length),
          })}
        >
          {firstRoom?.images?.[0] ? (
            <img
              alt=""
              data-image-kind="lodging"
              height={120}
              src={firstRoom.images[0]}
              width={120}
            />
          ) : null}
          {firstRoom?.roomsLeft === 1 ? (
            <p className="t-xxs">
              Last room
              <Icon name="fire" size={12} />
            </p>
          ) : null}
        </div>

        <div className="room-group-info">
          <div className="room-group-title">
            <div>
              <h3 className="t-s">{roomName}</h3>
              {sharedDescription ? (
                <p className="t-xxs room-description">{sharedDescription}</p>
              ) : null}
            </div>
            {booked && !priced ? null : (
              <p className="t-xxs room-group-price">
                {!disableSelection && "from "}
                <b>{formatMinor(lowestPrice, currency)}</b>
              </p>
            )}
          </div>

          <div className="key-info t-xxs">
            {guests ? (
              <p>
                <Icon name="people" size={16} />
                {booked
                  ? `${guests} ${guests === 1 ? "guest" : "guests"}`
                  : guests === 1
                    ? "Up to 1 guest"
                    : `Up to ${guests} guests`}
              </p>
            ) : null}
            {beds.length > 0 ? (
              <p>
                <Icon name="bed-double" size={16} />
                {beds.join(", ")}
              </p>
            ) : null}
          </div>

          {rates.length > 1 ? (
            <button
              className="view-rates-btn t-xxs"
              onClick={onToggleExpand}
              type="button"
            >
              {isExpanded ? "Hide rates" : `View ${rates.length} rates`}
              <Icon
                misc
                name={`misc-chevron-${isExpanded ? "up" : "down"}`}
                size={14}
              />
            </button>
          ) : null}
        </div>
      </div>

      <div className={clsx("rates-list-wrapper", { open: isExpanded })}>
        <div className="rates-list">
          {rates.map(({ product, room }) => (
            <RoomRateItem
              booked={booked}
              companyName={companyName}
              disableSelection={disableSelection}
              duration={duration}
              isLoadingMore={loadingRoomId === room.id}
              key={room.id}
              onQuantityChange={(delta) =>
                onQuantityChange(room.id, product, room, delta)
              }
              onViewMore={() => onViewMore(room, product)}
              product={product}
              quantity={selectedQuantities.get(room.id) || 0}
              room={room}
              roomCount={product.rooms?.length}
              viewer={viewer}
            />
          ))}
        </div>
      </div>
    </Styles>
  );
}

const Styles = styled.div`
  border-radius: 20px;
  border: 1px solid var(--borderMedium);
  padding: 12px;
  background: var(--bgPrimary);
  box-shadow: 0 20px 40px 0 rgba(0, 0, 0, 0.05);

  .room-group-header {
    display: flex;
    gap: 16px;

    .picture {
      flex-shrink: 0;
      width: 120px;
      height: 120px;
      border-radius: 12px;
      overflow: hidden;
      background-color: var(--bgSoft);
      position: relative;

      &.placeholder {
        border: 1px dashed var(--borderHard);
        background-image: url("/images/itinerary-builder/lodgings/placeholder.png");
        background-position: center;
        background-repeat: no-repeat;
      }

      /* A booked room without a photo: the hotels' own placeholder
         picture, filling the frame as a hotel card's does. */
      &.photo-placeholder {
        background: var(--bgSoft)
          url("/images/itinerary-builder/lodgings/placeholder.png") center /
          cover;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      p {
        height: 28px;
        border-bottom-right-radius: 12px;
        padding-inline: 12px;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(12.5px);
        color: white;
        display: flex;
        align-items: center;
        gap: 4px;
        position: absolute;
        top: 0;
        left: 0;
      }
    }

    .room-group-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 4px;

      .room-group-title {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;

        .room-description {
          color: var(--textNormal);
          margin-top: 4px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .room-group-price {
          color: var(--textBold);
          flex-shrink: 0;
          white-space: nowrap;
        }
      }

      .key-info {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 16px;

        > p {
          color: var(--textNormal);
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }

      .view-rates-btn {
        display: flex;
        align-items: center;
        gap: 6px;
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        font-weight: 600;
        align-self: flex-start;

        &:hover {
          color: var(--highlight);
        }
      }
    }

    /* A 120px picture inside a phone-wide card left the title one word per
       line — smaller picture, and the price drops under the name instead of
       competing with it for the same row. Last in the block so it outranks
       the base rules above at equal specificity. */
    @media (max-width: 768px) {
      gap: 12px;

      .picture {
        width: 88px;
        height: 88px;
      }

      .room-group-info .room-group-title {
        flex-direction: column;
        gap: 4px;

        /* The .t-xs step (14/24): long provider names ran to three lines
           at .t-s beside the picture. */
        h3 {
          font-size: 14px;
          line-height: 24px;
        }

        /* The card has no room for prose on a phone — the full description
           is one tap away in the room detail. */
        .room-description {
          display: none;
        }
      }
    }
  }

  .rates-list-wrapper {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.25s ease;

    &.open {
      grid-template-rows: 1fr;
    }
  }

  .rates-list {
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
`;
