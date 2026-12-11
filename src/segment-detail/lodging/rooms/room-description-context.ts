import { createContext, useContext } from "react";

/** A room's own copy, for a formatter to read. */
export interface RoomDescriptionRequest {
  currencyCode?: string;
  description: string;
}

/** A room's copy in the sections the room detail shows. */
export interface RoomDescriptionResponse {
  roomTitle: string;
  sections: { infos: string[]; sectionTitle: string }[];
}

/**
 * A host's room-description formatter. The API's AI rewrite
 * (`POST /agent/room-description`) was deleted with no replacement, so no
 * host has one today.
 */
export type FormatRoomDescription = (
  payload: RoomDescriptionRequest
) => Promise<RoomDescriptionResponse>;

/**
 * The host's room-description formatter, for the rooms of a stay already on
 * a trip: their detail reads in the same sections the search's does. Without
 * a provider the detail shows the room's own copy as it was saved.
 */
export const RoomDescriptionContext =
  createContext<FormatRoomDescription | null>(null);

export const useRoomDescriptionFormatter = (): FormatRoomDescription | null =>
  useContext(RoomDescriptionContext);
