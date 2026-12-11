import { useState } from "react";
import styled from "styled-components";

import { useRoomDescriptionFormatter } from "../../../lodging/rooms/room-description-context";
import type { RoomDescriptionResponse } from "../../../lodging/rooms/room-description-context";
import RoomDetailModal from "../../../lodging/rooms/RoomDetailModal";
import RoomGroupCard from "../../../lodging/rooms/RoomGroupCard";
import {
  isBreakfastIncluded,
  isRoomRefundable,
} from "../../../lodging/stay-rules";
import type {
  SegmentDetailRoomDetails,
  SegmentDetailRoomOffer,
  SegmentDetailRoom as Room,
} from "../../../types";

/**
 * Everything the trip kept about a room, as one text for the AI room
 * description — the search's detail sends the offer's room the same way.
 */
const roomDescriptionText = (room: Room): string =>
  [
    room?.name ? `Room: ${room.name}` : null,
    room?.description ? `Description: ${room.description}` : null,
    room?.category ? `Rate: ${room.category}` : null,
    room?.beds?.length ? `Beds: ${room.beds.join(", ")}` : null,
    room?.amenities?.length ? `Amenities: ${room.amenities.join(", ")}` : null,
    typeof room?.adults === "number"
      ? `Occupancy: ${room.adults} adults${room.children ? `, ${room.children} children` : ""}`
      : null,
    isBreakfastIncluded(room?.policies?.breakfast)
      ? "Breakfast: included"
      : null,
    room?.policies?.refund
      ? `Refundable: ${isRoomRefundable(room.policies.refund) ? "yes" : "no"}`
      : null,
    room?.policies?.deadline
      ? `Free cancellation until: ${room.policies.deadline}`
      : null,
    room?.policies?.summary ? `Cancellation: ${room.policies.summary}` : null,
    room?.ratePlanCode ? `Rate plan code: ${room.ratePlanCode}` : null,
  ]
    .filter(Boolean)
    .join("\n");

/** The booked room, in the shape the search's room components read. */
const toRoomDetails = (room: Room, index: number) =>
  ({
    amenities: room?.amenities ?? [],
    bedTypes: room?.beds ?? [],
    breakfastIncluded: isBreakfastIncluded(room?.policies?.breakfast),
    category: room?.category ?? undefined,
    // The policy prose IS the description an itinerary room has — without it
    // the modal opened almost empty. The writer sometimes stores bare
    // "True"/"False" flags in these fields; those aren't prose.
    description: [
      room?.description,
      room?.policies?.summary,
      room?.policies?.breakfast,
      room?.policies?.refund,
    ]
      .filter(
        (copy): copy is string =>
          Boolean(copy) && copy !== "True" && copy !== "False"
      )
      .join(". "),
    id: `${room?.name ?? "room"}-${index}`,
    images: room?.image ? [room.image] : [],
    name: room?.name ?? `Room ${index + 1}`,
    occupancy: { maxOccupancy: (room?.adults ?? 0) + (room?.children ?? 0) },
  }) as unknown as SegmentDetailRoomDetails;

/**
 * The modal's raw view reads the cancellation deadline, refundability and
 * breakfast off the OFFER, not the room — a consumer that passes no product
 * loses those three lines. An itinerary segment knows all three, so it hands
 * them over in the shape the modal reads.
 */
const toRoomProduct = (room: Room) => ({
  breakfastIncluded: isBreakfastIncluded(room?.policies?.breakfast),
  policies: {
    cancellation: {
      deadline: room?.policies?.deadline ?? undefined,
      isCancellable: isRoomRefundable(room?.policies?.refund),
    },
  },
  /**
   * A zero rate the modal hides, and it still has to be here: it formats a
   * price unconditionally, and Intl.NumberFormat THROWS on a missing currency
   * code rather than falling back. An empty rate took the trip page down.
   */
  rate: { currency: "USD", finalPrice: 0 },
  status: { isRefundable: isRoomRefundable(room?.policies?.refund) },
});

const guestCount = (room: Room): number =>
  (room?.adults ?? 0) + (room?.children ?? 0);

/** The stay the rooms are booked for, as the segment keeps it. */
export interface BookedStay {
  currency?: string | null;
  /** Nights from check-in to check-out. */
  nights: number;
  /** The whole stay's price in minor units — every room together. */
  priceMinor?: number | null;
}

/**
 * Rooms booked alike — the same room on the same rate — read as one card
 * with their count, as the search's card shows a rate for several rooms.
 */
export const bookedRoomGroups = (rooms: Room[]): Room[][] => [
  ...rooms
    .reduce((groups, room) => {
      const key = [room.name, room.category, room.ratePlanCode].join("|");
      groups.set(key, [...(groups.get(key) ?? []), room]);

      return groups;
    }, new Map<string, Room[]>())
    .values(),
];

/**
 * A booked room as the search card's rate: its breakfast and cancellation
 * read the one way every app reads them, and the stay's price only when the
 * card holds every room of it. Nothing it never filed (the payment terms, a
 * per-room price) is made up: the card leaves those off.
 */
const toBookedProduct = (
  rooms: Room[],
  priceMinor: number | undefined,
  currency: string | null | undefined
): SegmentDetailRoomOffer => {
  const room = rooms[0];
  const refundable = isRoomRefundable(room?.policies?.refund);
  const rate = { currency: currency || "USD", finalPrice: priceMinor };

  return {
    breakfastIncluded: isBreakfastIncluded(room?.policies?.breakfast),
    convertedRate: rate,
    policies: {
      cancellation: {
        deadline: room?.policies?.deadline ?? undefined,
        isCancellable: refundable,
      },
    },
    rate,
    rooms,
    status: { isRefundable: refundable },
  } as unknown as SegmentDetailRoomOffer;
};

/** The room's own references, where they're read without opening anything. */
const References = ({ room }: { room: Room }) =>
  room?.gdslocator || room?.confirmationNumber ? (
    <div className="references t-xxs">
      {room.gdslocator ? (
        <p>
          GDS locator <b>{room.gdslocator}</b>
        </p>
      ) : null}
      {room.confirmationNumber ? (
        <p>
          Confirmation <b>{room.confirmationNumber}</b>
        </p>
      ) : null}
    </div>
  ) : null;

/**
 * THE rooms of a booked stay — one reading of each room's policies, in two
 * densities. "compact" is the traveler's trip: a line per room and More for
 * the room detail modal (the card treatment belongs to search, not to a
 * booked stay). "detailed" is the advisor's drawer: each room on the search
 * drawer's own room card, read-only, with its references under it.
 */
export default function BookedRooms({
  density,
  rooms,
  stay,
}: {
  density: "compact" | "detailed";
  rooms: Room[];
  /** Detailed: the nights and the stay's price the cards are read with. */
  stay?: BookedStay;
}) {
  const [openRoom, setOpenRoom] = useState<Room | null>(null);
  const openIndex = rooms.indexOf(openRoom as Room);
  const formatRoomDescription = useRoomDescriptionFormatter();

  const [formatted, setFormatted] = useState<RoomDescriptionResponse | null>(
    null
  );

  const [isFormatting, setIsFormatting] = useState(false);
  const [hasFormatError, setHasFormatError] = useState(false);

  // The room's detail in the search's sections, from all the trip kept about
  // it; the room's own copy until (or unless) the host's formatter answers.
  const showRoom = (room: Room) => {
    setOpenRoom(room);
    setFormatted(null);
    setHasFormatError(false);
    const description = roomDescriptionText(room);

    if (!(formatRoomDescription && description)) {
      return;
    }

    setIsFormatting(true);
    formatRoomDescription({ description })
      .then(setFormatted)
      .catch(() => setHasFormatError(true))
      .finally(() => setIsFormatting(false));
  };

  const modal = openRoom ? (
    <RoomDetailModal
      disableSelection
      formattedDescription={formatted}
      hasFormatError={hasFormatError}
      hotelData={null}
      isLoading={isFormatting}
      product={toRoomProduct(openRoom) as never}
      room={toRoomDetails(openRoom, Math.max(openIndex, 0))}
      setVisible={() => setOpenRoom(null)}
      viewer="traveler"
      visible
    />
  ) : null;

  if (density === "detailed") {
    const groups = bookedRoomGroups(rooms);

    // The stay's price is every room's: it belongs to a card only when one
    // card holds them all.
    const price =
      groups.length === 1 && typeof stay?.priceMinor === "number"
        ? stay.priceMinor
        : undefined;

    return (
      <Styles className="detailed">
        {groups.map((group, index) => {
          const room = group[0] as Room;
          const id = `${room.name || "room"}-${index.toString()}`;

          return (
            <div className="booked-room" key={id}>
              <RoomGroupCard
                booked
                companyName=""
                disableSelection
                duration={stay?.nights ?? 1}
                isExpanded
                loadingRoomId={null}
                onQuantityChange={() => undefined}
                onToggleExpand={() => undefined}
                onViewMore={() => showRoom(room)}
                rates={[
                  {
                    product: toBookedProduct(group, price, stay?.currency),
                    room: {
                      ...toRoomDetails(room, index),
                      // The card's two lines are the room's own words; the
                      // policies read as tags, the rest in More.
                      description: room.description ?? "",
                      id,
                      ratePlanClientId: room.ratePlanCode ?? undefined,
                    },
                  },
                ]}
                roomName={room.name || `Room ${index + 1}`}
                selectedQuantities={new Map()}
                viewer="advisor"
              />

              {group.map((booked, at) => (
                <References key={`${id}-${at.toString()}`} room={booked} />
              ))}
            </div>
          );
        })}

        {modal}
      </Styles>
    );
  }

  return (
    <Styles className="compact">
      <h3 className="t-s">Rooms</h3>

      {rooms.map((room, index) => {
        const guests = guestCount(room);

        return (
          <div key={`${room?.name ?? "room"}-${index.toString()}`}>
            <p className="t-xs room-line">
              {room?.name ?? `Room ${index + 1}`}
              {guests ? ` (${guests} guest${guests === 1 ? "" : "s"})` : ""}
              <button
                className="more t-xxs"
                onClick={() => showRoom(room)}
                type="button"
              >
                More
              </button>
            </p>

            <References room={room} />
          </div>
        );
      })}

      {modal}
    </Styles>
  );
}

const Styles = styled.div`
  display: flex;
  flex-direction: column;

  &.compact {
    gap: 12px;
  }

  &.detailed {
    gap: 16px;
  }

  .room-line {
    margin: 0;
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .more {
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

  .references {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    color: var(--textNormal);

    p {
      margin: 0;
    }
  }

  &.compact .references {
    padding-left: 4px;
  }

  /* Each card's references under it, at the card's inner edge. */
  .booked-room {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .references {
      padding-inline: 12px;
    }
  }
`;
