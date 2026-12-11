import styled from "styled-components";

import { Icon } from "../../../kit";
import Tooltip from "../../../shared/components/Tooltip";
import type { SegmentDetailRoom as Room } from "../../../types";

interface Props {
  label: string;
  rooms: Room[];
}

export default function Rooms({ label, rooms }: Props) {
  return (
    <Styles>
      <div className="header">
        <h3 className="t-s">{label}</h3>
        {(rooms[0]?.children || 0) > 0 ? (
          <Tooltip
            content={
              <p className="t-xxs">
                The selected rate may have a separate children policy. Confirm
                it before travel.
              </p>
            }
            minWidth={360}
            placement="top"
          >
            <Icon name="alert" size={16} />
          </Tooltip>
        ) : null}
      </div>

      <div className="rooms">
        {rooms.map((room, index) => {
          const guestCount = (room.adults || 0) + (room.children || 0);

          return (
            <div className="room" key={`${room.name || "room"}-${index}`}>
              <div>
                <strong className="t-xs">
                  {room.name || `Room ${index + 1}`}
                </strong>
                {guestCount ? (
                  <p className="t-xxs">{guestCount} guests</p>
                ) : null}
              </div>
              {room.beds?.length ? (
                <p className="t-xxs">Beds: {room.beds.join(", ")}</p>
              ) : null}
              {room.policies?.breakfast ? (
                <p className="t-xxs">Breakfast: {room.policies.breakfast}</p>
              ) : null}
              {room.policies?.refund ? (
                <p className="t-xxs">Refund: {room.policies.refund}</p>
              ) : null}
              {room.policies?.summary ? (
                <p className="t-xxs">Cancellation: {room.policies.summary}</p>
              ) : null}
              {room.policies?.deadline ? (
                <p className="t-xxs">Cancel by: {room.policies.deadline}</p>
              ) : null}
              {room.gdslocator ? (
                <p className="t-xxs">GDS locator: {room.gdslocator}</p>
              ) : null}
              {room.confirmationNumber ? (
                <p className="t-xxs">Confirmation: {room.confirmationNumber}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </Styles>
  );
}

const Styles = styled.div`
  .header {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .rooms {
    display: grid;
    gap: 8px;
  }

  .room {
    padding: 12px;
    border: 1px solid var(--borderSoft);
    border-radius: 8px;
  }
`;
