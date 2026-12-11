/**
 * The calendar days of a trip, `YYYY-MM-DD` each, from its start date to its
 * end date inclusive. Unreadable dates, or an end before the start, give no
 * days.
 */
export const getTripDays = (
  tripStartDate: string,
  tripEndDate: string
): string[] => {
  const startDate = new Date(tripStartDate.split("T")[0] as string);
  const endDate = new Date(tripEndDate.split("T")[0] as string);

  const daysDifference =
    Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

  const allTripDays = Array.from<string>({ length: daysDifference });

  const currentDate = startDate;

  for (let i = 0; i < daysDifference; i += 1) {
    allTripDays[i] = currentDate.toISOString().split("T")[0] as string;
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return allTripDays;
};
