import dayjs from "dayjs";

export const formatDate = (date: string): string => {
  return dayjs(date).format("MM-DD-YYYY");
};

/**
 * A travel date, or a range of them, as a person reads it: "Oct 29, 2026", or
 * "Oct 29 – Nov 2, 2026". Travel dates belong to the place, not the viewer's
 * zone, so only the calendar day of each ISO value is read. A same-day range
 * is one date, never "Oct 29 – Oct 29, 2026". An unreadable start gives "".
 */
export function formatDateRange(start: string, end?: string): string {
  const startDate = dayjs(start.slice(0, 10));
  const endDate = end ? dayjs(end.slice(0, 10)) : null;

  if (!startDate.isValid()) {
    return "";
  }

  if (endDate?.isValid() && !endDate.isSame(startDate, "day")) {
    return `${startDate.format("MMM D")} – ${endDate.format("MMM D, YYYY")}`;
  }

  return startDate.format("MMM D, YYYY");
}

/** A clock time as the place reads it ("3:05 PM"): the zone offset is ignored. */
export function formatTime(date: string): string {
  return dayjs(date.slice(0, 19)).format("h:mm A");
}
