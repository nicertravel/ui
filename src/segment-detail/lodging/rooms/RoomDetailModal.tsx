import clsx from "clsx";
import { useState } from "react";
import styled from "styled-components";

import { formatMinor, Dialog, Icon, Tooltip } from "../../kit";
import {
  COMMISSION_NOT_STATED,
  GROSS_COMMISSION,
} from "../../shared/components/ShortCommission";
import type {
  SegmentDetailHotel as Hotel,
  SegmentDetailRoomDetails,
  SegmentDetailRoomOffer,
} from "../../types";
import { hotelCancellationStatus } from "../cancellation-status";
import { bedLabels } from "./bed-label";

/** One dot per image: past this the strip outgrows the modal. */
const MODAL_IMAGE_CAP = 20;

interface FormattedSection {
  infos: string[];
  sectionTitle: string;
}

interface FormattedRoomDescription {
  roomTitle: string;
  sections: FormattedSection[];
}

interface RoomDetailModalProps {
  disableSelection?: boolean;
  formattedDescription: FormattedRoomDescription | null;
  hasFormatError: boolean;
  hotelData: Hotel | null;
  isLoading?: boolean;
  isSelected?: boolean;
  onSelect?: () => void;
  product?: SegmentDetailRoomOffer | null;
  room: SegmentDetailRoomDetails | null;
  roomCount?: number;
  setVisible: (visible: boolean) => void;
  viewer: "advisor" | "traveler";
  visible: boolean;
}

export default function RoomDetailModal({
  visible,
  setVisible,
  room,
  product,
  hotelData,
  formattedDescription,
  hasFormatError,
  isLoading,
  disableSelection,
  isSelected,
  onSelect,
  roomCount,
  viewer,
}: RoomDetailModalProps) {
  const roomImages = room?.images || [];
  const showFormattedView = formattedDescription && !hasFormatError;

  if (!visible) {
    return null;
  }

  const title = formattedDescription?.roomTitle || room?.name || "Room Details";
  const nights = hotelData?.duration || 0;
  // The searched currency, as the rate list shows it; the breakdown below
  // stays in the currency the rate is charged in.
  const displayRate = product?.convertedRate ?? product?.rate;
  const isConverted = displayRate?.currency !== product?.rate?.currency;

  const selectAction = {
    hierarchy: "primary" as const,
    label: isSelected
      ? "Deselect"
      : roomCount && roomCount > 1
        ? `Select ${roomCount} rooms`
        : "Select room",
    onClick:
      onSelect ??
      (() => {
        /* noop */
      }),
  };

  const actions = [
    {
      hierarchy: "secondary" as const,
      label: "Close",
      onClick: () => setVisible(false),
    },
    ...(disableSelection ? [] : [selectAction]),
  ];

  const validImages = roomImages
    .filter(
      (url) =>
        url &&
        !(
          url.includes("default-room") ||
          url.includes("placeholder") ||
          url.includes("smith-dev-assets") ||
          url.includes("roomlisting_200")
        )
    )
    // The slider draws one dot per image — past ~20 the dot strip outgrows
    // the modal (worst on phones), and nobody pages through 60 room photos.
    .slice(0, MODAL_IMAGE_CAP);

  return (
    <Dialog
      actions={actions}
      id="room-details"
      setVisible={setVisible}
      style={{ maxHeight: 720, overflow: "hidden", width: 520 }}
    >
      <Styles className="no-scrollbar">
        <div className={clsx("dialog-header", { truncate: isLoading })}>
          <h6 className="t-s">{title}</h6>
          {isLoading && (
            <span className="ai-badge t-xxs">
              <img
                alt=""
                height={14}
                src="/images/itinerary-builder/ai.svg"
                width={14}
              />
              Enhancing with AI...
            </span>
          )}
        </div>

        {validImages.length > 0 && <ImageSliderLocal images={validImages} />}

        {product && (product.rate?.finalPrice ?? 0) > 0 && (
          <div className="price-bar">
            <div>
              <p className="t-xxs">
                {nights} {nights === 1 ? "night" : "nights"}
              </p>
              {isConverted ? (
                <Tooltip
                  label={`Estimate — this rate is charged in ${product.rate?.currency}`}
                >
                  <span className="t-xxs">Est.</span>
                </Tooltip>
              ) : null}
              {displayRate ? (
                <b className="t-xs">
                  {formatMinor(displayRate.finalPrice, displayRate.currency)}
                </b>
              ) : null}
            </div>
            <div className="price-bar-right">
              {viewer === "advisor" &&
              product.convertedRate?.commission?.amount ? (
                <p className="t-xxs commission">
                  {GROSS_COMMISSION}:{" "}
                  {formatMinor(
                    product.convertedRate.commission.amount,
                    product.convertedRate.currency
                  )}
                </p>
              ) : viewer === "advisor" &&
                product.convertedRate?.commission?.isCommissionable ? (
                <p className="t-xxs commission">{COMMISSION_NOT_STATED}</p>
              ) : null}
              {viewer === "traveler" &&
              product.convertedRate?.cashback?.amount ? (
                <p className="t-xxs cashback">
                  Cashback:{" "}
                  {formatMinor(
                    product.convertedRate.cashback.amount,
                    product.convertedRate.currency
                  )}
                </p>
              ) : null}
              {roomCount && roomCount > 1 ? (
                <p className="t-xxs rooms-badge">{roomCount} rooms</p>
              ) : null}
            </div>
          </div>
        )}

        {isLoading ? (
          <FallbackView hotelData={hotelData} product={product} room={room} />
        ) : showFormattedView ? (
          <div className="fade-in">
            <FormattedView
              formattedDescription={formattedDescription}
              hotelData={hotelData}
            />
            <RawDescriptionDisclaimer
              hotelData={hotelData}
              product={product}
              room={room}
            />
          </div>
        ) : (
          <FallbackView hotelData={hotelData} product={product} room={room} />
        )}
      </Styles>
    </Dialog>
  );
}

function ImageSliderLocal({ images }: { images: string[] }) {
  const [activeImage, setActiveImage] = useState(0);

  const prev = () =>
    setActiveImage((i) => (i === 0 ? images.length - 1 : i - 1));

  const next = () =>
    setActiveImage((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="slider">
      <img
        alt={`Room view ${activeImage + 1}`}
        data-image-kind="lodging"
        height={250}
        src={images[activeImage]}
        width={520}
      />

      {images.length > 1 && (
        <div className="slider-nav">
          <button onClick={prev} type="button">
            <Icon misc name="misc-arrow-left" />
          </button>

          <div>
            {images.map((img, i) => (
              <figure
                className={clsx({ active: activeImage === i })}
                key={img}
              />
            ))}
          </div>

          <button onClick={next} type="button">
            <Icon misc name="misc-arrow-right" />
          </button>
        </div>
      )}
    </div>
  );
}

function FormattedView({
  formattedDescription,
  hotelData,
}: {
  formattedDescription: FormattedRoomDescription;
  hotelData: Hotel | null;
}) {
  return (
    <>
      <div className="sections">
        {formattedDescription.sections.map((section) => (
          <div className="section" key={section.sectionTitle}>
            <h4 className="t-xs">{section.sectionTitle}</h4>
            <ul>
              {section.infos.map((info) => (
                <li className="t-xxs" key={info}>
                  <Icon name="check" size={14} />
                  {info}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <ContactInfo hotelData={hotelData} />
    </>
  );
}

/** Sentences a paragraph holds when the copy has no breaks of its own. */
const SENTENCES_PER_PARAGRAPH = 3;

/**
 * The provider's room copy in readable paragraphs, with no request: its own
 * line and HTML breaks, else, for the usual single blob, its sentences a few
 * to a paragraph. Tags are dropped, never rendered.
 */
const descriptionParagraphs = (description: string): string[] => {
  const text = description
    .replace(/<br\s*\/?>|<\/?p[^>]*>|<\/?li[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&");

  const blocks = text
    .split(/\n+/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (blocks.length !== 1) {
    return blocks;
  }

  const sentences = blocks[0]?.split(/(?<=[.!?])\s+(?=[A-Z0-9])/) ?? [];
  const paragraphs: string[] = [];

  for (let i = 0; i < sentences.length; i += SENTENCES_PER_PARAGRAPH) {
    paragraphs.push(sentences.slice(i, i + SENTENCES_PER_PARAGRAPH).join(" "));
  }

  return paragraphs;
};

function FallbackView({
  room,
  product,
  hotelData,
}: {
  room: SegmentDetailRoomDetails | null;
  product?: SegmentDetailRoomOffer | null;
  hotelData: Hotel | null;
}) {
  const refundable = hotelCancellationStatus(
    product?.policies?.cancellation?.isCancellable,
    [
      room?.category,
      room?.description,
      product?.policies?.cancellation?.description,
    ]
  );

  const additionalDetails = Object.entries(
    room?.additionalDetails ?? {}
  ).filter(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

  const detailLabels: Record<string, string> = {
    availabilityRemaining: "Rooms remaining",
    childAgeRestrictions: "Child age restrictions",
    commissionPerRoom: `${GROSS_COMMISSION} per room`,
    depositRequired: "Deposit required",
    guaranteeRequired: "Guarantee required",
    paymentAtProperty: "Pay at property",
    paymentPolicy: "Payment policy",
    restrictions: "Restrictions",
  };

  const displayDetail = (value: unknown): string => {
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    return Array.isArray(value) ? value.join(", ") : String(value);
  };

  return (
    <>
      {room?.description ? (
        <div className="fallback-field">
          <b className="t-xxs">Description</b>
          {descriptionParagraphs(room.description).map((paragraph, index) => (
            <p className="t-xxs" key={index}>
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}

      {bedLabels(room?.bedTypes).length ? (
        <div className="fallback-field">
          <b className="t-xxs">Beds</b>
          <p className="t-xxs">{bedLabels(room?.bedTypes).join(", ")}</p>
        </div>
      ) : null}

      {room?.occupancy?.maxOccupancy ? (
        <div className="fallback-field">
          <b className="t-xxs">Max Occupancy</b>
          <p className="t-xxs">{room.occupancy.maxOccupancy} guests</p>
        </div>
      ) : null}

      {room?.amenities?.length ? (
        <div className="fallback-field">
          <b className="t-xxs">Amenities</b>
          <p className="t-xxs">{room.amenities.join(", ")}</p>
        </div>
      ) : null}

      {product?.policies?.cancellation?.deadline ? (
        <div className="fallback-field">
          <b className="t-xxs">Cancellation Deadline</b>
          <p className="t-xxs">{product.policies.cancellation.deadline}</p>
        </div>
      ) : null}

      {product?.policies?.cancellation?.description ? (
        <div className="fallback-field">
          <b className="t-xxs">Cancellation policy</b>
          <p className="t-xxs">{product.policies.cancellation.description}</p>
        </div>
      ) : null}

      {product?.rate?.breakdown ? (
        <div className="fallback-field">
          <b className="t-xxs">Price breakdown</b>
          <div className="additional-details">
            <p className="t-xxs">
              Base:{" "}
              {formatMinor(
                product.rate.breakdown.basePrice,
                product.rate.currency
              )}
            </p>
            <p className="t-xxs">
              Taxes and fees:{" "}
              {formatMinor(
                product.rate.breakdown.taxesAndFees,
                product.rate.currency
              )}
            </p>
            <p className="t-xxs">
              Total:{" "}
              {formatMinor(product.rate.finalPrice, product.rate.currency)}
            </p>
          </div>
        </div>
      ) : null}

      {/* Only when the offer actually says: with no product this printed a
          flat "No", which is a claim about someone's booking, not a blank. */}
      {product?.status?.isRefundable == null ? null : (
        <div className="fallback-field">
          <b className="t-xxs">Refundable</b>
          <p className="t-xxs">
            {refundable === null
              ? "Conditions need confirmation"
              : refundable
                ? "Yes — conditions apply"
                : "No"}
          </p>
        </div>
      )}

      {(room?.breakfastIncluded != null ||
        product?.breakfastIncluded != null) && (
        <div className="fallback-field">
          <b className="t-xxs">Breakfast</b>
          <p className="t-xxs">
            {room?.breakfastIncluded || product?.breakfastIncluded
              ? "Included"
              : "Not included"}
          </p>
        </div>
      )}

      {additionalDetails.length > 0 && (
        <div className="fallback-field">
          <b className="t-xxs">Additional Details</b>
          <div className="additional-details">
            {additionalDetails.map(([key, value]) => (
              <p className="t-xxs" key={key}>
                <b>{detailLabels[key] ?? key}:</b> {displayDetail(value)}
              </p>
            ))}
          </div>
        </div>
      )}

      <ContactInfo hotelData={hotelData} />
    </>
  );
}

function ContactInfo({ hotelData }: { hotelData: Hotel | null }) {
  const hasContact =
    hotelData?.contact?.email ||
    hotelData?.contact?.phone ||
    hotelData?.contact?.fax ||
    hotelData?.contact?.website;

  if (!hasContact) {
    return null;
  }

  return (
    <div className="contact">
      <h4 className="t-xs">Contact</h4>
      <div className="contact-items">
        {hotelData?.contact?.email && (
          <a className="t-xxs" href={`mailto:${hotelData.contact.email}`}>
            <Icon name="mail" size={14} />
            {hotelData.contact.email}
          </a>
        )}
        {hotelData?.contact?.phone && (
          <a className="t-xxs" href={`tel:${hotelData.contact.phone}`}>
            <Icon name="phone" size={14} />
            {hotelData.contact.phone}
          </a>
        )}
        {hotelData?.contact?.fax && (
          <span className="t-xxs">
            <Icon name="phone" size={14} />
            Fax: {hotelData.contact.fax}
          </span>
        )}
        {hotelData?.contact?.website && (
          <a
            className="t-xxs"
            href={hotelData.contact.website}
            rel="noopener"
            target="_blank"
          >
            <Icon name="globe" size={14} />
            {hotelData.contact.website}
          </a>
        )}
      </div>
    </div>
  );
}

function RawDescriptionDisclaimer({
  room,
  product,
  hotelData,
}: {
  room: SegmentDetailRoomDetails | null;
  product?: SegmentDetailRoomOffer | null;
  hotelData: Hotel | null;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="raw-disclaimer">
      <div className="warning">
        <Icon name="alert" size={14} />
        <p className="t-xxs">
          <b>Warning:</b> This rate description has been enhanced by AI and may
          not be 100% accurate. You are responsible for verifying all details
          (click View raw description link below)
        </p>
      </div>

      <button
        className="t-xxs toggle"
        onClick={() => setExpanded((prev) => !prev)}
        type="button"
      >
        {expanded ? "Hide" : "View"} raw description as returned by property{" "}
        <Icon
          misc
          name={`misc-chevron-${expanded ? "up" : "down"}`}
          size={14}
        />
      </button>

      {expanded && (
        <div className="raw-content">
          <FallbackView hotelData={hotelData} product={product} room={room} />
        </div>
      )}
    </div>
  );
}

const Styles = styled.div`
  max-height: 560px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-bottom: 8px;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .fade-in {
    display: flex;
    flex-direction: column;
    gap: 24px;
    animation: fadeIn 0.35s ease;
  }

  .dialog-header {
    display: flex;
    align-items: center;
    gap: 10px;

    &.truncate h6 {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .ai-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 20px;
    background: var(--brandBg);
    color: white;
    font-weight: 500;
    animation: pulse 1.5s ease-in-out infinite;

    img {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      animation: scale 750ms ease-in-out infinite alternate;
    }

    @keyframes scale {
      to {
        transform: scale(0.8);
      }
    }

    @keyframes pulse {
      0%,
      100% {
        opacity: 1;
      }
      50% {
        opacity: 0.6;
      }
    }
  }

  .loading {
    height: 200px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: var(--textNormal);
  }

  .slider {
    border-radius: 12px;
    position: relative;

    img {
      width: 100%;
      height: 250px;
      object-fit: cover;
      border-radius: 12px;
      display: block;
    }

    .slider-nav {
      border-radius: 14px;
      padding: 4px;
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      gap: 12px;
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);

      div {
        display: flex;
        gap: 4px;

        figure {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: white;
          opacity: 0.5;

          &.active {
            opacity: 1;
          }
        }
      }

      button {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        border: none;

        &:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      }
    }
  }

  .price-bar {
    border-radius: 12px;
    padding: 12px 16px;
    background: var(--bgSoft);
    display: flex;
    /* On a phone the commission's full name takes its own line. */
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 16px;

    > div {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .commission {
      color: var(--warning700);
    }

    .cashback {
      color: var(--positive700);
    }

    .price-bar-right {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 8px;
    }

    .rooms-badge {
      background: #dbeafe;
      color: #1d4ed8;
      border-radius: 20px;
      padding: 2px 10px;
      font-weight: 600;
    }
  }

  .sections {
    display: flex;
    flex-direction: column;
    gap: 20px;

    .section {
      h4 {
        margin-bottom: 8px;
      }

      ul {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 6px;

        li {
          color: var(--textNormal);
          display: flex;
          align-items: flex-start;
          gap: 8px;

          .ui-icon {
            flex-shrink: 0;
            margin-top: 2px;
            color: var(--positive500);
          }
        }
      }
    }
  }

  .contact {
    border-top: 1px solid var(--borderSoft);
    padding-top: 16px;

    h4 {
      margin-bottom: 8px;
    }

    .contact-items {
      display: flex;
      flex-direction: column;
      gap: 6px;

      a,
      span {
        color: var(--textNormal);
        display: flex;
        align-items: center;
        gap: 8px;
        text-decoration: none;
      }

      a:hover {
        color: var(--highlight);
      }
    }
  }

  .fallback-field {
    display: flex;
    flex-direction: column;
    gap: 4px;

    p {
      color: var(--textNormal);
    }
  }

  .additional-details {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .raw-disclaimer {
    border-top: 1px solid var(--borderSoft);
    padding-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;

    .warning {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      color: var(--textNormal);

      .ui-icon {
        flex-shrink: 0;
        margin-top: 2px;
        color: var(--warning500);
      }
    }

    .toggle {
      display: flex;
      align-items: center;
      gap: 6px;
      background: none;
      border: none;
      cursor: pointer;
      font-weight: 600;
      padding: 0;

      &:hover {
        color: var(--highlight);
      }
    }

    .raw-content {
      border-radius: 8px;
      padding: 16px;
      background: var(--bgSoft);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
  }
`;
