/**
 * Where the API publishes media (see the Sabre search adapter in apps/api).
 * The host is per-environment and this layer has no env of its own, so it
 * follows the app's own hostname — which says nothing on an agency's own
 * booking domain (`book.agency.com`). Apps served there name their
 * environment with `setMediaEnvironment` at startup.
 */
let mediaBaseUrl = `https://media.${
  typeof window !== "undefined" &&
  window.location.hostname.endsWith("nicer.travel") &&
  !window.location.hostname.includes("dev")
    ? ""
    : "dev."
}nicer.travel`;

export const setMediaEnvironment = (appEnv: string): void => {
  mediaBaseUrl = `https://media.${appEnv === "prod" ? "" : `${appEnv}.`}nicer.travel`;
};

/**
 * An airline's logo by its IATA code: the rule the API applies when its
 * reference table has none. Order snapshots and segments typed by hand or
 * read from a confirmation keep only the code, so the same rule finds their
 * logo instead of leaving the generic plane. A miss still falls back to it:
 * AirlineLogo swaps to the icon on a 404.
 */
export const airlineLogoUrl = (code?: string | null): string | null =>
  code && /^[A-Z0-9]{2}$/u.test(code)
    ? `${mediaBaseUrl}/logo-airline/airlines/for-light-background/full-color-logo/${code}.svg`
    : null;
