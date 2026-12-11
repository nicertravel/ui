import styled from "styled-components";

import { formatMinor, Icon, Spinner, Tag, Tooltip } from "../../kit";
import {
  COMMISSION_NOT_STATED,
  GROSS_COMMISSION,
} from "../../shared/components/ShortCommission";
import { rateCodeFullNameGetter } from "../../shared/utils";
import type {
  SegmentDetailRoomDetails,
  SegmentDetailRoomOffer,
} from "../../types";
import { hotelCancellationStatus } from "../cancellation-status";
import { hotelCardLabels } from "../card-labels";
import { programmeNameOf } from "../rate-programmes";

interface RoomRateItemProps {
  /**
   * A room already booked, read from the itinerary: its terms are only what
   * the booking kept, so a tag it never filed stays off the card instead of
   * reading as "unavailable" or as a refusal, and a price it can't name for
   * this room alone stays off too.
   */
  booked?: boolean;
  companyName: string;
  disableSelection: boolean;
  duration: number;
  isLoadingMore: boolean;
  onQuantityChange: (delta: number) => void;
  onViewMore: () => void;
  product: SegmentDetailRoomOffer;
  quantity: number;
  room: SegmentDetailRoomDetails & { id: string };
  roomCount?: number;
  viewer: "advisor" | "traveler";
}

function hasBreakfastIncluded(
  room?: SegmentDetailRoomDetails | null,
  product?: SegmentDetailRoomOffer | null
) {
  return (
    (room?.breakfastIncluded != null &&
      room?.breakfastIncluded !== undefined) ||
    (product?.breakfastIncluded != null &&
      product?.breakfastIncluded !== undefined)
  );
}

const paymentPolicyLabel = (
  product: SegmentDetailRoomOffer,
  room: SegmentDetailRoomDetails
): string => {
  if (product.isPrepaidRate === true) {
    return "Prepaid rate";
  }

  if (room.additionalDetails?.paymentAtProperty === true) {
    return "Pay at property";
  }

  if (room.additionalDetails?.guaranteeRequired === true) {
    return "Guarantee required";
  }

  if (room.additionalDetails?.depositRequired === true) {
    return "Deposit required";
  }

  return "Payment policy unavailable";
};

export default function RoomRateItem({
  booked = false,
  product,
  room,
  companyName,
  duration,
  disableSelection,
  isLoadingMore,
  onQuantityChange,
  onViewMore,
  quantity,
  roomCount,
  viewer,
}: RoomRateItemProps) {
  const payment = paymentPolicyLabel(product, room);

  const cancellable = hotelCancellationStatus(
    product.policies?.cancellation?.isCancellable,
    [
      room.category,
      room.description,
      product.policies?.cancellation?.description,
    ]
  );

  const programme = room.ratePlanCode
    ? programmeNameOf(room.ratePlanCode, companyName)
    : undefined;

  const displayRate = product.convertedRate ?? product.rate;
  const price = displayRate.finalPrice;
  const isConverted = displayRate.currency !== product.rate.currency;

  return (
    <Styles key={room.id}>
      <div className="rate-top">
        <div className="rate-info">
          <div className="rate-name-row">
            <p className="t-xxs rate-name">
              {room.category ||
                programme ||
                room.ratePlanCode ||
                "Standard Rate"}
            </p>
            {isLoadingMore ? (
              <Spinner size={16} />
            ) : (
              <button
                className="t-xxs more-link"
                onClick={onViewMore}
                type="button"
              >
                More
              </button>
            )}
          </div>

          {room.description?.trim() ? (
            <p className="t-xxs rate-description">{room.description}</p>
          ) : null}
          {/* The programme by name ("Preferred Hotels", not PUF); the code
              stays a hover away for the GDS. */}
          {room.ratePlanCode ? (
            <div className="t-xxs hotel-rate">
              Hotel rate:{" "}
              {programme ? (
                <Tooltip
                  className="rate-code"
                  label={`Rate code ${room.ratePlanCode}`}
                >
                  <span>{programme}</span>
                </Tooltip>
              ) : (
                room.ratePlanCode
              )}
            </div>
          ) : null}

          <div className="features">
            {room.bookingRequirements?.membership ? (
              <Tooltip label="Enter the lead guest's own membership number before payment.">
                <Tag
                  label={
                    room.bookingRequirements.membership.programName
                      ? `${room.bookingRequirements.membership.programName} member rate`
                      : "Hotel member rate"
                  }
                  type="warning"
                />
              </Tooltip>
            ) : null}
            {room.bookingRequirements?.acceptedCardCodes ? (
              <Tooltip
                label={
                  hotelCardLabels(
                    room.bookingRequirements.acceptedCardCodes
                  ).join(", ") || "No supported card was provided by the hotel."
                }
              >
                <Tag label="Accepted cards" type="default" />
              </Tooltip>
            ) : null}
            {booked && payment === "Payment policy unavailable" ? null : (
              <Tag
                label={payment}
                type={product.isPrepaidRate ? "positive" : "warning"}
              />
            )}
            {hasBreakfastIncluded(room, product) ? (
              <Tag
                label={
                  room.breakfastIncluded || product.breakfastIncluded
                    ? "Breakfast included"
                    : "Breakfast not included"
                }
                type={
                  room.breakfastIncluded || product.breakfastIncluded
                    ? "positive"
                    : "default"
                }
              />
            ) : null}
            {booked && cancellable == null ? null : (
              <Tag
                label={
                  cancellable == null
                    ? "Check cancellation policy"
                    : cancellable
                      ? "Refundable — conditions apply"
                      : "Non-refundable"
                }
                type={
                  cancellable == null
                    ? "default"
                    : cancellable
                      ? "positive"
                      : "negative"
                }
              />
            )}
            {room.ratePlanClientId ? (
              <Tooltip
                label={rateCodeFullNameGetter(
                  room.ratePlanClientId,
                  companyName
                )}
              >
                <Tag label={room.ratePlanClientId} type="positive" />
              </Tooltip>
            ) : null}
            {room.roomsLeft !== undefined && room.roomsLeft !== null ? (
              <Tag
                label={`${room.roomsLeft} room${room.roomsLeft === 1 ? "" : "s"} left`}
                type={room.roomsLeft > 2 ? "default" : "warning"}
              />
            ) : null}
          </div>
        </div>

        <div className="rate-action">
          {roomCount && roomCount > 1 ? (
            <p className="t-xxs rooms-badge">{roomCount} rooms</p>
          ) : null}
          <div className="rate-price">
            {isConverted && (
              <>
                <Tooltip
                  className="estimate"
                  label={`Estimate — this rate is charged in ${product.rate.currency}`}
                >
                  <span className="t-xxs">Est.</span>
                </Tooltip>{" "}
              </>
            )}
            {booked && typeof price !== "number" ? null : (
              <b className="t-xxs">
                {formatMinor(price, displayRate.currency)}
              </b>
            )}
            <p className="t-xxs">
              Total · {duration} {duration > 1 ? "nights" : "night"}
            </p>
          </div>
          {disableSelection ? null : quantity === 0 ? (
            <button
              className="select-btn"
              onClick={() => onQuantityChange(1)}
              type="button"
            >
              <Icon name="plus" size={16} />
            </button>
          ) : (
            <div className="quantity-control">
              <button
                className="qty-btn"
                onClick={() => onQuantityChange(-1)}
                type="button"
              >
                <Icon name="minus" size={14} />
              </button>
              <span className="qty-value t-xxs">{quantity}</span>
              <button
                className="qty-btn"
                onClick={() => onQuantityChange(1)}
                type="button"
              >
                <Icon name="plus" size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {viewer === "advisor" && product.convertedRate?.commission?.amount ? (
        <b className="t-xxs room-commission">
          {GROSS_COMMISSION}:{" "}
          {formatMinor(
            product.convertedRate.commission.amount || 0,
            product.convertedRate.currency
          )}
        </b>
      ) : viewer === "advisor" &&
        product.convertedRate?.commission?.isCommissionable ? (
        <b className="t-xxs room-commission">{COMMISSION_NOT_STATED}</b>
      ) : null}

      {viewer === "traveler" && product.convertedRate?.cashback?.amount ? (
        <b className="t-xxs room-cashback">
          Cashback:{" "}
          {formatMinor(
            product.convertedRate.cashback.amount || 0,
            product.convertedRate.currency
          )}
        </b>
      ) : null}
    </Styles>
  );
}

const Styles = styled.div`
  padding: 16px 0;
  border-bottom: 1px solid var(--borderSoft);

  &:first-child {
    margin-top: 12px;
    border-top: 1px solid var(--borderSoft);
    padding-top: 16px;
  }

  &:last-child {
    border-bottom: none;
    padding-bottom: 4px;
  }

  .rate-top {
    display: flex;
    gap: 16px;
    align-items: flex-start;

    .rate-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;

      .rate-name-row {
        display: flex;
        align-items: center;
        height: 21px;
        gap: 12px;

        .rate-name {
          font-weight: 600;
        }

        .more-link {
          background: none;
          border: none;
          padding: 0;
          color: var(--textNormal);
          border-bottom: 1px solid var(--textNormal);
          cursor: pointer;

          &:hover {
            color: var(--highlight);
          }
        }
      }

      .hotel-rate .rate-code {
        display: inline-flex;
      }

      /* The full text is behind More, as on the room above. */
      .rate-description {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .features {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    }

    .rate-action {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;

      .rate-price {
        text-align: right;

        .estimate {
          display: inline-flex;
        }

        p {
          color: var(--textNormal);
        }
      }

      .select-btn {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        border: 1px solid var(--borderHard);
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: 300ms;

        &:hover {
          background: var(--bgSoft);
        }
      }

      .quantity-control {
        display: flex;
        align-items: center;
        gap: 4px;

        .qty-btn {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 1px solid var(--borderHard);
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: 200ms;

          &:hover {
            background: var(--bgSoft);
          }
        }

        .qty-value {
          min-width: 20px;
          text-align: center;
          font-weight: 600;
        }
      }
    }

    /* Phones re-stack the row: the name owns a full line (it was the first
       thing crushed when the stepper appeared), price and stepper share the
       second, tags wrap on the third. display: contents lifts the info
       column's children into this flex container so pure CSS can reorder
       them. Last in the block so it outranks the base rules above at equal
       specificity; desktop keeps its two-column layout untouched. */
    @media (max-width: 768px) {
      flex-wrap: wrap;
      row-gap: 10px;

      .rate-info {
        display: contents;
      }

      .rate-name-row {
        order: 1;
        flex: 1 1 100%;
        height: auto;
        justify-content: space-between;
      }

      .rate-action {
        order: 2;
        width: 100%;
        justify-content: space-between;

        .rate-price {
          text-align: left;
          display: flex;
          align-items: baseline;
          gap: 12px;
        }
      }

      .features {
        order: 3;
        flex: 1 1 100%;
      }
    }
  }

  .room-commission {
    color: var(--warning700);
  }

  .room-cashback {
    color: var(--positive700);
  }

  .rooms-badge {
    background: #dbeafe;
    color: #1d4ed8;
    border-radius: 20px;
    padding: 2px 10px;
    font-weight: 600;
  }
`;
