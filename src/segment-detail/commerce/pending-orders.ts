/**
 * "08:12" — what is left of an open checkout or a hold, never below zero. A
 * hold can run for hours: "2:05:12".
 */
export const timeLeft = (milliseconds: number): string => {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const clock = `${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return hours > 0 ? `${hours}:${clock}` : clock;
};
