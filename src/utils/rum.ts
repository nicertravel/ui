import { AwsRum } from "aws-rum-web";
import type { AwsRumConfig } from "aws-rum-web";

import { portalRumFetch } from "./rum-portal";

/**
 * Only the Nicer API. `addXRayTraceIdHeader` makes the RUM client attach
 * `X-Amzn-Trace-Id` to every matching request; a third party (Stripe,
 * Mixpanel, Intercom) does not list that header in its
 * `Access-Control-Allow-Headers`, so its preflight would fail and the call
 * would never leave the browser. RUM tests the URL exactly as passed to
 * `fetch`, unresolved, so the same-origin `/api/` path that Amplify rewrites
 * to the API needs its own pattern; without it, portal API failures never
 * reached RUM as http events.
 */
const API_URL_PATTERNS = [
  /^https:\/\/api(\.dev|\.stage)?\.nicer\.travel\//,
  /^\/api\//,
  // The agent chat answers from a Lambda function URL instead of the API
  // domain, so it needs its own pattern or it stays the one call with no link
  // between the browser session and the Lambda span. Checked before widening
  // this: the chat URL now allows `x-amzn-trace-id` (services/support/agent)
  // and the `/ai` function URL allows `*`, so no preflight starts failing. A
  // function URL that does not allow the header would break at the preflight.
  /^https:\/\/[a-z0-9]+\.lambda-url\.us-east-1\.on\.aws\//,
];

const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1"];
const RUM_REGION = "us-east-1";
const RUM_ENDPOINT = "https://dataplane.rum.us-east-1.amazonaws.com";
const FULL_SAMPLE_RATE = 1;

/**
 * How often queued events go to RUM: one `PutRumEvents` call per tick, and
 * only when something is queued. The client's 5 s default showed a call every
 * few seconds of activity. It cannot go much higher: each tick sends one batch
 * (20 events in the portal, to fit the 60 KB keepalive limit when leaving), so
 * 10 s still moves 120 events a minute. The client also flushes on
 * `visibilitychange` to hidden and on `pagehide`.
 */
const DISPATCH_INTERVAL_MS = 10_000;

type SessionAttributes = Record<string, string | number | boolean | undefined>;

let client: AwsRum | undefined;
let sensitiveSurface = false;

/**
 * What the errors plugin must not report. Every entry paged david@ in dev
 * without a bug behind it:
 * - AbortError: leaving a screen cancels its open requests (LodgingDetail,
 *   LodgingSearchView, every `useEffect` cleanup with an AbortController).
 * - ResizeObserver loop: Chrome's own "you resized during layout" notice,
 *   harmless and unfixable from app code.
 * - "Script error." with no error object: a cross-origin script (an
 *   extension, a widget) failed and the browser hides everything about it.
 * - A stack inside a browser extension.
 * - vite:preloadError: a tab from an older release asked for a chunk that no
 *   longer exists; `recoverStaleAssets` reloads it.
 * - react-dnd's "Cannot call hover while not dragging.": the HTML5 backend
 *   delivers one last hover after a drop ends. Nothing is lost.
 * - A request the network never answered ("Failed to fetch", Firefox's
 *   "NetworkError when attempting to fetch resource.", Safari's "Load
 *   failed"): a laptop waking up, a dropped connection, a tab from an older
 *   release calling a route that no longer exists. The http plugin still
 *   records each one as an http event with its URL, so an API or CORS outage
 *   stays visible in RUM and in the API's own alarms; only the duplicate
 *   error, which emailed the team for every blip, goes.
 * - An answer the screen expects and shows: 401 (the session ended, the
 *   person signs in again) and 409 (someone else changed the trip first).
 * - What a person typed or let expire: a wrong password, a refresh token
 *   Cognito no longer honors, an OAuth consent request that expired.
 * `recordError` runs the same filter, so a query cancelled on unmount stays
 * out too.
 * A 65 s fetch timeout (`TimeoutError`) and every 5XX stay reported.
 */
/** What `fetch` rejects with when no answer arrived, per browser. */
const NETWORK_FAILURES = new Set([
  "Failed to fetch",
  "NetworkError when attempting to fetch resource.",
  "Load failed",
  "A network error has occurred.",
  "signal is aborted without reason",
]);

/** Answers the screens handle: the session ended; the trip changed first. */
const EXPECTED_STATUSES = new Set([401, 409]);

/**
 * Messages of answers a person causes and the screen explains: Cognito's
 * wrong password and dead refresh token, the API's 401 and 409 texts (for a
 * client that throws them without a status), and an expired OAuth consent.
 */
const EXPECTED_MESSAGES = [
  "Incorrect username or password.",
  "Invalid session for the user.",
  "Refresh Token has expired",
  "Unauthorized",
  "The caller token is invalid",
  "The trip changed. Read its latest revision",
  "There is no such authorization request",
];

/** The HTTP status an API error carries: `statusCode` (portal) or `status`. */
const statusOf = (thrown: unknown): number | undefined => {
  if (!thrown || typeof thrown !== "object") {
    return undefined;
  }

  const status =
    "statusCode" in thrown
      ? thrown.statusCode
      : "status" in thrown
        ? thrown.status
        : undefined;

  return typeof status === "number" ? status : undefined;
};

export const isTelemetryNoise = (
  event: Pick<ErrorEvent, "error"> | ErrorEvent | PromiseRejectionEvent
): boolean => {
  const thrown: unknown =
    "reason" in event ? event.reason : (event.error ?? undefined);

  const name =
    thrown && typeof thrown === "object" && "name" in thrown
      ? String(thrown.name)
      : "";

  const message =
    thrown && typeof thrown === "object" && "message" in thrown
      ? String(thrown.message)
      : "message" in event
        ? String(event.message ?? "")
        : "";

  const stack =
    thrown && typeof thrown === "object" && "stack" in thrown
      ? String(thrown.stack ?? "")
      : "";

  return (
    name === "AbortError" ||
    name === "NotAuthorizedException" ||
    EXPECTED_STATUSES.has(statusOf(thrown) ?? 0) ||
    NETWORK_FAILURES.has(message) ||
    EXPECTED_MESSAGES.some((expected) => message.startsWith(expected)) ||
    message.startsWith("ResizeObserver loop") ||
    message === "Cannot call hover while not dragging." ||
    (message === "Script error." && !thrown) ||
    /^(chrome|moz|safari)-extension:\/\//mu.test(stack) ||
    /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/u.test(
      message
    )
  );
};

/**
 * Starts CloudWatch RUM for one app. No-op locally and whenever the app
 * monitor id is missing, which is also the kill switch: the id stays unset in
 * Amplify until the API is deployed with `X-Amzn-Trace-Id` allowed by CORS.
 */
export const initRum = (
  app: string,
  appMonitorId: string | undefined,
  releaseId: string
): void => {
  sensitiveSurface = app === "checkout";

  if (!appMonitorId || LOCAL_HOSTNAMES.includes(window.location.hostname)) {
    return;
  }

  const config: AwsRumConfig = {
    // The app monitor's resource policy allows unsigned `rum:PutRumEvents`
    // only for this alias, so there is no Cognito identity pool to sign with.
    alias: `nicer-${app}`,
    allowCookies: true,
    dispatchInterval: DISPATCH_INTERVAL_MS,
    disableAutoPageView: sensitiveSurface,
    recordResourceUrl: !sensitiveSurface,
    ...(app === "portal"
      ? {
          fetchFunction: portalRumFetch,
          // An advisor session spans many routes and API calls.
          sessionEventLimit: 10_000,
          batchLimit: 20,
          useBeacon: false,
          compressionStrategy: { enabled: false },
        }
      : {}),
    enableXRay: true,
    endpoint: RUM_ENDPOINT,
    releaseId,
    sessionSampleRate: FULL_SAMPLE_RATE,
    signing: false,
    // Payment surfaces report explicit sanitized errors only; automatic HTTP,
    // error and performance plugins can capture URLs and arbitrary messages.
    telemetries: sensitiveSurface
      ? []
      : [
          ["errors", { ignore: isTelemetryNoise }],
          "performance",
          [
            "http",
            {
              addXRayTraceIdHeader: API_URL_PATTERNS,
              // Failed requests only: HttpErrorCount and the error alarms
              // need nothing else, and every request already leaves an X-Ray
              // trace with its status and latency. Recording each success too
              // doubled the events for no dashboard that reads them.
              recordAllRequests: false,
              ...(app === "portal" ? { urlsToInclude: API_URL_PATTERNS } : {}),
            },
          ],
        ],
  };

  try {
    client = new AwsRum(appMonitorId, releaseId, RUM_REGION, config);
  } catch {
    // Telemetry must never take the app down.
  }

  if (client && sensitiveSurface) {
    watchSensitiveSurface();
  }
};

/**
 * A payment-surface error without anything a person typed or an API sent: the
 * error's name and the code locations it passed through, query strings and
 * hashes removed. The message, cause and response never leave the browser.
 */
const sanitizedError = (error: unknown): Error => {
  const name =
    error && typeof error === "object" && "name" in error
      ? String(error.name)
          .replace(/[^A-Za-z]/gu, "")
          .slice(0, 40)
      : "";

  const stack =
    error && typeof error === "object" && "stack" in error
      ? String(error.stack ?? "")
      : "";

  const frames = [
    ...stack.matchAll(
      /(https?:\/\/[^\s()?#]+\.m?js)(?:[?#][^\s():]*)?:(\d+):(\d+)/gu
    ),
  ]
    .slice(0, 8)
    .map(([, url, line, column]) => `${url}:${line}:${column}`);

  const sanitized = new Error(
    `Application operation failed${name ? ` (${name})` : ""}`
  );

  sanitized.name = name || "Error";
  sanitized.stack = [
    `${sanitized.name}: ${sanitized.message}`,
    ...frames.map((frame) => `    at ${frame}`),
  ].join("\n");

  return sanitized;
};

/** Ids in a payment page path, so a page view names the route, not the order. */
const redactedPath = (pathname: string): string =>
  pathname
    .split("/")
    .map((segment) =>
      /^[A-Z]{2,4}[0-9A-Z]{20,}$/u.test(segment) || /\d{4,}/u.test(segment)
        ? ":id"
        : segment
    )
    .join("/");

/**
 * Payment surfaces turn off the automatic error plugin (it records messages),
 * so an error nothing caught, the kind that leaves a blank page, is recorded
 * here, sanitized, and every route change is a page view with its ids removed.
 */
const watchSensitiveSurface = (): void => {
  window.addEventListener("error", (event) => {
    if (!isTelemetryNoise(event)) {
      recordError(event.error ?? new Error("Uncaught script error"));
    }
  });
  window.addEventListener("unhandledrejection", (event) => {
    if (!isTelemetryNoise(event)) {
      recordError(event.reason);
    }
  });

  const recordPage = (): void => {
    try {
      client?.recordPageView(redactedPath(window.location.pathname));
    } catch {
      // Telemetry must never take the app down.
    }
  };

  recordPage();
  document.addEventListener("astro:page-load", recordPage);
  window.addEventListener("popstate", recordPage);
};

export const recordError = (error: unknown): void => {
  try {
    if (isTelemetryNoise({ error })) {
      return;
    }

    if (sensitiveSurface) {
      // Only the error's name and code locations: never its message, cause,
      // response or input.
      client?.recordError(sanitizedError(error));
    } else {
      client?.recordError(error);
    }
  } catch {
    // Telemetry must never take the app down.
  }
};

/** Attributes are searchable in Transaction Search. Never email or name. */
export const tagSession = (attributes: SessionAttributes): void => {
  if (!client) {
    return;
  }

  const defined: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(attributes)) {
    if (value !== undefined) {
      defined[key] = value;
    }
  }

  try {
    client.addSessionAttributes(defined);
  } catch {
    // Telemetry must never take the app down.
  }
};
