export interface Exclusion {
  name: string;
  /** Why no preview card shows it: at least a sentence, checked by the build. */
  reason: string;
}

/** Exported components without a card. */
export const componentExclusions: Exclusion[] = [
  {
    name: "ActivityDetail",
    reason:
      "Part of the trip segment detail; it needs a full itinerary segment from the API, which ItinerarySegmentDetail composes.",
  },
  {
    name: "AirlineLogo",
    reason:
      "Part of the trip segment detail: a carrier logo loaded from the network by code, with nothing to design on its own.",
  },
  {
    name: "CarPlate",
    reason:
      "Part of the trip segment detail's car rental view, shown inside ItinerarySegmentDetail only.",
  },
  {
    name: "ClippedText",
    reason:
      "Part of the trip segment detail: a text clamp used inside its descriptions, not a component for screens.",
  },
  {
    name: "CopyCode",
    reason:
      "Part of the trip segment detail: the copy button next to a confirmation code, only shown inside it.",
  },
  {
    name: "FlightRouteLayer",
    reason:
      "A map layer: it draws inside NicerMap, whose map library is left out of kit.js.",
  },
  {
    name: "GalleryViewer",
    reason:
      "Part of the trip segment detail's photo gallery, whose slider library is left out of kit.js.",
  },
  {
    name: "ItineraryAppointment",
    reason:
      "Part of the trip segment detail; it needs a full itinerary segment from the API.",
  },
  {
    name: "ItinerarySegmentDetail",
    reason:
      "The trip segment detail: it renders a full itinerary segment from the API and its map and gallery libraries are left out of kit.js, so a card would show an empty frame.",
  },
  {
    name: "Markdown",
    reason:
      "It renders Markdown with a library left out of kit.js; in a mock it shows the text as is.",
  },
  {
    name: "NicerMap",
    reason:
      "The map: mapbox-gl is left out of kit.js to keep it small, so a card would be blank.",
  },
  {
    name: "PhotoBadge",
    reason:
      "Part of the trip segment detail's photo header, shown inside it only.",
  },
  {
    name: "PhotoBanner",
    reason:
      "Part of the trip segment detail's photo header, whose slider library is left out of kit.js.",
  },
  {
    name: "PriceSnapshotLines",
    reason:
      "Part of the trip segment detail's booking details; it needs a price snapshot from the API.",
  },
  {
    name: "SegmentBookingDetails",
    reason:
      "Part of the trip segment detail; it needs a booking and its price snapshot from the API.",
  },
  {
    name: "AirDeskNotice",
    reason:
      "Part of an order's detail: it tells the advisor what the air desk does with a flight order the API returned.",
  },
  {
    name: "CarEndpoints",
    reason:
      "Part of the car rental detail: it needs the pickup and drop-off of a rental from the API.",
  },
  {
    name: "CarHeader",
    reason:
      "Part of the car rental detail: it needs a rental offer or segment from the API.",
  },
  {
    name: "FareCard",
    reason:
      "Part of the flight detail: it needs a fare option of a flight offer from the API.",
  },
  {
    name: "FareLuggage",
    reason:
      "Part of the flight detail: it needs the baggage allowances of a flight offer from the API.",
  },
  {
    name: "FareRules",
    reason:
      "Part of the flight detail: it needs the stored fare rules of a flight offer from the API.",
  },
  {
    name: "FlightJourney",
    reason:
      "Part of the flight detail: it needs the slices of a flight offer, order or segment from the API.",
  },
  {
    name: "RoomDetailModal",
    reason:
      "Part of the hotel detail: it needs a room and its rate from the API, and opens as a dialog.",
  },
  {
    name: "RoomGroupCard",
    reason:
      "Part of the hotel detail: it needs a room's rates from the API and the host's selection state.",
  },
  {
    name: "RouteEndsMap",
    reason:
      "A Mapbox map of a segment's two ends: the kit build stands Mapbox in with an empty component, so a card would show nothing.",
  },
  {
    name: "SegmentDetailTooltip",
    reason:
      "The segment detail's own hover tip for its icon rows; new work uses Tooltip.",
  },
  {
    name: "ShortCommission",
    reason:
      "Part of the search result cards: it needs a commission amount computed from an API offer.",
  },
  {
    name: "Calendar",
    reason:
      "Legacy: no front-end imports it, and it renders without its .days layout; new work uses CalendarV2.",
  },
  {
    name: "DateInput",
    reason:
      "Legacy: no front-end imports it; new work uses DateInputV2 with CalendarV2.",
  },
  {
    name: "ErrorBoundary",
    reason:
      "App infrastructure: it wraps a whole SPA and only takes over the screen after a crash; a mock never composes it.",
  },
  {
    name: "MaintenanceGate",
    reason:
      "App infrastructure: it asks the API whether the app is down before rendering it; there is nothing to design with it.",
  },
  {
    name: "StatusManager",
    reason:
      "NicerUI.render wraps every card and mock in it already; a screen raises a toast through StatusContext, which the Toast card shows.",
  },
  {
    name: "ThemeProvider",
    reason:
      "It renders nothing and saves the choice in localStorage, which sandboxed artifacts refuse; mocks use NicerUI.KitTheme or NicerUI.setTheme.",
  },
];

/** `.ui-*` classes no component renders, and why no pattern card shows them. */
export const classExclusions: Exclusion[] = [
  {
    name: "ui-drawer",
    reason:
      "The old bottom sheet, kept for screens not yet moved; new panels are DetailDrawer, which turns into a sheet on a phone.",
  },
  {
    name: "ui-image-reveal",
    reason:
      "Behaviour only: it hides an <img> until installImageFallbacks marks it loaded; the image placeholder card shows the result.",
  },
];
