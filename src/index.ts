// Components
export * from "./components/Actions";

export { default as Actions } from "./components/Actions";

export * from "./components/Autocomplete";

export { default as Autocomplete } from "./components/Autocomplete";

export * from "./components/Button";

export { default as Button } from "./components/Button";

export * from "./components/Calendar";

export { default as Calendar } from "./components/Calendar";

export * from "./components/CalendarV2";

export * from "./components/CardInput";

export { default as CardInput } from "./components/CardInput";

export * from "./components/Check";

export { default as Check } from "./components/Check";

export * from "./components/DateInput";

export { default as DateInput } from "./components/DateInput";

export * from "./components/DateInputV2";

export * from "./components/Dialog";

export { default as Dialog } from "./components/Dialog";

export * from "./components/DetailDrawer";

export { default as DetailDrawer } from "./components/DetailDrawer";

export * from "./components/Dropdown";

export { default as Dropdown } from "./components/Dropdown";

export * from "./components/EmptyState";

export { default as EmptyState } from "./components/EmptyState";

export { default as ErrorBoundary } from "./components/ErrorBoundary";

export * from "./components/FieldError";

export * from "./components/FileInput";

export { default as FileInput } from "./components/FileInput";

export * from "./components/Icon";

export { default as Icon } from "./components/Icon";

export * from "./components/IconButton";

export { default as IconButton } from "./components/IconButton";

export { default as MaintenanceGate } from "./components/MaintenanceGate";

export * from "./components/Markdown";

export * from "./components/Modal";

export { default as Modal } from "./components/Modal";

export * from "./components/NavButton";

export { default as NavButton } from "./components/NavButton";

export * from "./components/NumberInput";

export { default as NumberInput } from "./components/NumberInput";

export * from "./components/Overlay";

export { default as Overlay } from "./components/Overlay";

export * from "./components/Paginator";

export { default as Paginator } from "./components/Paginator";

export * from "./components/PhoneInput";

export { default as PhoneInput } from "./components/PhoneInput";

export * from "./components/SignInCard";

export { default as SignInCard } from "./components/SignInCard";

export * from "./components/AgencyMark";

export { default as AgencyMark } from "./components/AgencyMark";

export * from "./components/SideNav";

export { default as SideNav } from "./components/SideNav";

export { default as Grip } from "./components/Grip";

export * from "./utils/arrangement";

export { useFlip } from "./utils/flip";

export { type LiftedRow, liftRow } from "./utils/lift-row";

export { snapshot } from "./utils/snapshot";

export { useDragOrder } from "./utils/use-drag-order";

export * from "./components/PriceInput";

export { default as PriceInput } from "./components/PriceInput";

export * from "./components/RadioButton";

export { default as RadioButton } from "./components/RadioButton";

export * from "./components/Select";

export { default as RangeSlider } from "./components/RangeSlider";

export { default as Select } from "./components/Select";

export * from "./components/Separator";

export { default as Separator } from "./components/Separator";

export * from "./components/Spinner";

export { default as Spinner } from "./components/Spinner";

export { default as StatusManager } from "./components/StatusManager";

export * from "./components/Switch";

export { default as Switch } from "./components/Switch";

export * from "./components/Tabs";

export { default as Tabs } from "./components/Tabs";

export * from "./components/Tag";

export { default as Tag } from "./components/Tag";

export * from "./components/TextArea";

export { default as TextArea } from "./components/TextArea";

export * from "./components/TextInput";

export { default as TextInput } from "./components/TextInput";

export * from "./components/ThemeProvider";

export { default as ThemeProvider } from "./components/ThemeProvider";

export { default as ThemeSwitch } from "./components/ThemeSwitch";

export * from "./components/TimeInput";

export { default as TimeInput } from "./components/TimeInput";

export * from "./components/Toast";

export { default as Toast } from "./components/Toast";

export * from "./components/Tour";

export { default as Tour } from "./components/Tour";

export * from "./components/Toggle";

export { default as Toggle } from "./components/Toggle";

export * from "./components/Tooltip";

export { default as Tooltip } from "./components/Tooltip";

// Contexts
export * from "./contexts/StatusContext";

export * from "./contexts/ThemeContext";

// Utils
export { default as cards, type CardBrand } from "./utils/cards";

export * from "./utils/commission-labels";

export { formatDateRange, formatTime } from "./utils/dates";

export * from "./utils/haptics";

export * from "./utils/image-fallbacks";

export * from "./utils/mcp-connections";

export * from "./utils/money";

export * from "./utils/order-status";

export * from "./utils/recover-stale-assets";

export * from "./utils/use-debounce";

export * from "./utils/use-loaded-image";

export { initRum, recordError, tagSession } from "./utils/rum";

export {
  applyCssVars,
  readInlineJson,
  setFavicon,
  setFontStylesheet,
  setMetaContent,
} from "./utils/site-theme";

// Itinerary segment detail: the advisor's drawer, the traveler's trip and the
// staff console read a segment through these. The host maps its own trip,
// order and offer types onto the `SegmentDetail*` shapes, passes its Mapbox
// token, and loads `@nicertravel/ui/segment-detail.css` once.
export type * from "./segment-detail/types";

export {
  type AdvisorBlocks,
  default as ItinerarySegmentDetail,
} from "./segment-detail/itinerary/segment-detail/ItinerarySegmentDetail";

export {
  segmentBooking,
  default as SegmentBookingDetails,
} from "./segment-detail/commerce/SegmentBookingDetails";

export {
  type ItineraryDaySegment,
  type ItineraryDocument,
  labelParts,
  type OngoingSegment as ItineraryOngoingSegment,
  type ProjectedItineraryDay,
  toPerDays,
} from "./segment-detail/itinerary/per-days";

export {
  type AirportCoordinates,
  type AirportLookup,
  useAirportCoordinates,
} from "./segment-detail/map/use-airport-coordinates";

export { setMediaEnvironment } from "./segment-detail/shared/airline-logo";

export { segmentPurchaseChip } from "./segment-detail/commerce/labels";

export { default as ActivityDetail } from "./segment-detail/activities/ActivityDetail";

export { default as AirlineLogo } from "./segment-detail/shared/components/AirlineLogo";

export { CarPlate } from "./segment-detail/car-rental/CarRentalParts";

export { default as ClippedText } from "./segment-detail/shared/components/ClippedText";

export { default as CopyCode } from "./segment-detail/commerce/CopyCode";

export {
  type GalleryPhoto,
  default as GalleryViewer,
} from "./segment-detail/shared/components/GalleryViewer";

export {
  PhotoBadge,
  default as PhotoBanner,
} from "./segment-detail/shared/components/PhotoBanner";

export { default as ItineraryAppointment } from "./segment-detail/itinerary/segment-detail/modules/Appointment";

export {
  type MapTools,
  default as NicerMap,
} from "./segment-detail/map/NicerMap";

export {
  FlightRouteLayer,
  legsFromPairs,
  legsLeaving,
  type RouteLeg,
  type RoutePlace,
} from "./segment-detail/map/FlightRoute";

export {
  DARK_MAP_STYLE,
  NICER_MAP_STYLE,
  SATELLITE_MAP_STYLE,
  useIsDarkTheme,
  useMapStyle,
} from "./segment-detail/map/map-theme";

export {
  hasPriceBreakdown,
  default as PriceSnapshotLines,
} from "./segment-detail/commerce/PriceSnapshotLines";

export { airDeskFor } from "./segment-detail/commerce/AirDeskNotice";

export {
  airlineDisplayName,
  operatingCarrierOf,
  stopsLabel,
} from "./segment-detail/flights/flight-labels";

export {
  type FlightTypeValue,
  getInferredFlightType,
} from "./segment-detail/shared/flight-utils";

export { defaultRateCodes } from "./segment-detail/lodging/rate-programmes";

export { formatDateTime } from "./segment-detail/shared/utils";

export { timeLeft } from "./segment-detail/commerce/pending-orders";

export { useTimeLeft } from "./segment-detail/commerce/use-time-left";

// The rest of what the segment detail is built from, for the hosts' own
// search, order and chat views that draw the same pieces.
export {
  CarEndpoints,
  CarHeader,
  carSpecChips,
} from "./segment-detail/car-rental/CarRentalParts";

export {
  airDepartmentTicketingNote,
  default as AirDeskNotice,
} from "./segment-detail/commerce/AirDeskNotice";

export { hotelMembershipOf } from "./segment-detail/commerce/OrderTravelers";

export {
  default as FareCard,
  fareFeatures,
} from "./segment-detail/flights/flight-detail/FareCard";

export { default as FareLuggage } from "./segment-detail/flights/flight-detail/FareLuggage";

export { default as FareRules } from "./segment-detail/flights/flight-detail/FareRules";

export { taxesExplanation } from "./segment-detail/flights/flight-detail/TaxesInfo";

export { storedLuggageGroups } from "./segment-detail/flights/flight-detail/luggage-lines";

export {
  checkedBagsLabel,
  dayShift,
  layoverLabel,
  segmentOperatedBy,
  sliceAirlines,
  sliceAirportChanges,
  sliceFareLabel,
  sliceStopAirports,
  sliceStops,
  sliceTerminalChanges,
} from "./segment-detail/flights/flight-labels";

export { default as FlightJourney } from "./segment-detail/flights/journey/FlightJourney";

export {
  flightTitle,
  formatJourneyMinutes,
  offerSliceLabel,
  slicesFromItinerary,
  slicesFromOffer,
  slicesFromOrder,
} from "./segment-detail/flights/journey/journey";

export { getTripDays } from "./segment-detail/itinerary/trip-days";

export { hotelCancellationStatus } from "./segment-detail/lodging/cancellation-status";

export { companyFilterProgrammes } from "./segment-detail/lodging/rate-programmes";

export { default as RoomDetailModal } from "./segment-detail/lodging/rooms/RoomDetailModal";

export { default as RoomGroupCard } from "./segment-detail/lodging/rooms/RoomGroupCard";

export { bedLabel, bedLabels } from "./segment-detail/lodging/rooms/bed-label";

export {
  type RoomDescriptionRequest,
  type RoomDescriptionResponse,
} from "./segment-detail/lodging/rooms/room-description-context";

export {
  isBreakfastIncluded,
  isRoomRefundable,
} from "./segment-detail/lodging/stay-rules";

export { greatCircle } from "./segment-detail/map/FlightRoute";

export { default as RouteEndsMap } from "./segment-detail/map/RouteEndsMap";

export { AMENITIES_MAP } from "./segment-detail/shared/AmenitiesMapper";

export { airlineLogoUrl } from "./segment-detail/shared/airline-logo";

export {
  COMMISSION_NOT_STATED,
  GROSS_COMMISSION,
  default as ShortCommission,
} from "./segment-detail/shared/components/ShortCommission";

export { default as SegmentDetailTooltip } from "./segment-detail/shared/components/Tooltip";

export {
  groupFlightOffers,
  shortCarrierName,
} from "./segment-detail/shared/flight-utils";

export { usePhoneLayout } from "./segment-detail/shared/use-phone-layout";

export {
  capitalizeWords,
  carCategoryLabel,
  folded,
  formatComission,
  formatItineraryDate,
  formatMinutes,
  rateCodeFullNameGetter,
} from "./segment-detail/shared/utils";

export {
  HOTEL_BRANDS as TRAVELER_HOTEL_BRANDS,
  MEAL_LABELS as TRAVELER_MEAL_LABELS,
  PET_KINDS as TRAVELER_PET_KINDS,
  PROGRAM_BRANDS as TRAVELER_PROGRAM_BRANDS,
  PROGRAM_NAMES as TRAVELER_PROGRAM_NAMES,
  ROOM_TYPES as TRAVELER_ROOM_TYPES,
} from "./segment-detail/traveler/choices";
