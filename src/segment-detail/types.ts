// Neutral shapes the segment detail reads: only the fields its components
// use, so a host's own trip, order and offer types are assignable to them.
// No app contract is imported here; each host maps its types onto these.

/** In place of `ItineraryActivitySegment`. */
export type SegmentDetailActivity = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  amenities?: string[];
  title?: string | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
  additionalInfo?: string[];
  cancellationPolicy?: {
    isCancellable: boolean;
    cancelIfBadWeather?: boolean;
    freeDeadline?: string;
  };
  dropoffInstructions?: string;
  dropoffLocation?: SegmentDetailPlace;
  durationMinutes?: number;
  durationText?: string;
  exclusions?: string[];
  inclusions?: string[];
  itinerarySteps?: {
    title: string;
    description?: string;
    durationMinutes?: number;
    durationText?: string;
    location?: SegmentDetailPlace;
  }[];
  languages?: string[];
  location?: SegmentDetailPlace;
  maxTravelersPerBooking?: number;
  pickupInstructions?: string;
  pickupLocation?: SegmentDetailPlace;
  reviews?: {
    averageRating?: number;
    totalReviews?: number;
  };
};

/** In place of `CheckoutOrder`. */
export type SegmentDetailOrder = {
  checkoutIntent?: "HOLD" | "BOOK" | null;
  companyName: string;
  currentProductSnapshot:
    | SegmentDetailHotelProductSnapshot
    | SegmentDetailFlightProductSnapshot
    | SegmentDetailCarRentalProductSnapshot
    | SegmentDetailInsuranceProductSnapshot
    | SegmentDetailDirectProductSnapshot;
  fulfillment: {
    agencyTicketing?: {
      queuedAt: string | null;
    };
    items: SegmentDetailOrderFulfillment[];
    state: SegmentDetailFulfillmentState;
  };
  participantRequirements: SegmentDetailParticipantRequirements;
  participants: {
    displayName: string | null;
    email?: string | null;
    emailMasked: string | null;
    hotelMembership?: SegmentDetailHotelMembershipSummary | null;
    participantId: string;
    phone?: string | null;
    phoneMasked: string | null;
    role: "DRIVER" | "GUEST" | "INSURED" | "PAYER" | "TRAVELER";
  }[];
  paymentTerms: SegmentDetailPaymentTerms;
  productSnapshot:
    | SegmentDetailHotelProductSnapshot
    | SegmentDetailFlightProductSnapshot
    | SegmentDetailCarRentalProductSnapshot
    | SegmentDetailInsuranceProductSnapshot
    | SegmentDetailDirectProductSnapshot;
  productType:
    | "PLANNING_FEE"
    | "EXTRA_PAYMENT"
    | "HOTEL"
    | "FLIGHT"
    | "INSURANCE"
    | "CAR_RENTAL";
  reservation: {
    holdExpiresAt: string | null;
    paymentDeadline: string | null;
    providerLocator: string | null;
    supplierConfirmations?: {
      marketingCarrierCode: string;
      supplierConfirmation: string;
    }[];
  };
  status:
    | "DRAFT"
    | "AWAITING_PAYMENT"
    | "HOLDING"
    | "HELD"
    | "PAYMENT_PROCESSING"
    | "TICKETING"
    | "BOOKED"
    | "CANCELLATION_PROCESSING"
    | "CANCELLED"
    | "EXPIRED"
    | "NEEDS_ATTENTION"
    | "FAILED";
};

/** In place of `BookingPriceSnapshot`. */
export type SegmentDetailPriceSnapshot = {
  baseMinor: number | null;
  currency: string;
  discounts: SegmentDetailPriceComponent[];
  fees: SegmentDetailPriceComponent[];
  taxes: SegmentDetailPriceComponent[];
};

/** In place of `SegmentPurchaseProjection`. */
export type SegmentDetailPurchase = {
  items: readonly {
    externalReference: string | null;
    fulfillment:
      | "FAILED"
      | "ISSUED"
      | "UNKNOWN"
      | "NOT_STARTED"
      | "PENDING_ISSUANCE"
      | "PARTIALLY_ISSUED";
    orderId: string | null;
    reservation:
      | "HOLDING"
      | "HELD"
      | "CANCELLATION_PROCESSING"
      | "CANCELLED"
      | "EXPIRED"
      | "CONFIRMED"
      | "UNKNOWN"
      | "NOT_STARTED";
  }[];
  paid: boolean;
  payOnSite: boolean;
};

/** In place of `OrderResource`. */
export type SegmentDetailOrderResource =
  | SegmentDetailOrder
  | SegmentDetailRecordedOrderResource;

/** In place of `FulfillmentState`. */
export type SegmentDetailFulfillmentState =
  | "FAILED"
  | "ISSUED"
  | "UNKNOWN"
  | "NOT_STARTED"
  | "PENDING_ISSUANCE"
  | "PARTIALLY_ISSUED";

/** In place of `ReservationState`. */
export type SegmentDetailReservationState =
  | "HOLDING"
  | "HELD"
  | "CANCELLATION_PROCESSING"
  | "CANCELLED"
  | "EXPIRED"
  | "CONFIRMED"
  | "UNKNOWN"
  | "NOT_STARTED";

/** In place of `FlightOfferResource`. */
export type SegmentDetailFlightOffer = {
  cabin: "BUSINESS" | "ECONOMY" | "FIRST" | "PREMIUM_ECONOMY";
  owner: {
    code: string;
  };
  passengers: {
    count: number;
  }[];
  price: {
    currency: string;
    totalMinor: number;
  };
  refundable: boolean;
  slices: {
    durationMinutes: number;
    segments: SegmentDetailFlightSegment[];
  }[];
  ticketingDeadline: string | null;
};

/** In place of `OrderFulfillment`. */
export type SegmentDetailOrderFulfillment =
  | {
      fulfillmentId: string;
      kind: "TICKET";
      passengerReference: string;
      ticketNumber: string;
    }
  | {
      confirmationNumber: string;
      fulfillmentId: string;
      kind: "HOTEL_CONFIRMATION";
    }
  | {
      fulfillmentId: string;
      kind: "POLICY";
      policyNumber: string;
    }
  | {
      fulfillmentId: string;
      kind: "VOUCHER";
      voucherReference: string;
    };

/** In place of `FlightBaggageCharge`. */
export type SegmentDetailBaggageCharge = {
  firstPiece: number;
  lastPiece: number;
  passengerReference: string;
  price: SegmentDetailMoney;
  segmentReferences: string[];
  size: SegmentDetailBaggageSize | null;
  type: "CHECKED" | "CARRY_ON";
  weight: SegmentDetailBaggageWeight | null;
};

/** In place of `FlightFareOption`. */
export type SegmentDetailFareOption = {
  baggage?: {
    description?: string | null;
    passengerReference: string;
    pieces: number | null;
    segmentReference: string;
    size?: SegmentDetailBaggageSize | null;
    type: "CHECKED" | "CARRY_ON";
    weight: SegmentDetailBaggageWeight | null;
  }[];
};

/** In place of `FlightRules`. */
export type SegmentDetailFlightRules = {
  afterDeparture?: {
    cancellation: SegmentDetailFareRule;
    change: SegmentDetailFareRule;
  };
  cancellation: SegmentDetailFareRule;
  change: SegmentDetailFareRule;
};

/** In place of `ItineraryFlightSegment`. */
export type SegmentDetailFlight = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  flightType: "one-way" | "round-trip" | "multi-city";
  amenities?: string[];
  title?: string | null;
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
  baggageCharges?: {
    firstPiece: number;
    lastPiece: number;
    passengerReference: string;
    price: {
      amountMinor: number;
      currency: string;
    };
    segmentReferences: string[];
    size: {
      dimensions: number[] | null;
      linear: number | null;
      unit: "CM" | "IN";
    } | null;
    type: "CHECKED" | "CARRY_ON";
    weight: {
      unit: "KG" | "LB";
      value: number;
    } | null;
  }[];
  brandFeatures?: {
    availability: "CHARGEABLE" | "INCLUDED" | "NOT_OFFERED";
    name: string;
  }[];
  commercialSnapshot?: {
    calculationInputs: {
      [key: string]: string | number | boolean | null;
    };
    expectedAdvisorEarning: {
      amountMinor: number;
      currency: string;
    } | null;
    expectedSupplierCommission: {
      amountMinor: number;
      currency: string;
    } | null;
  };
  fareRules?: {
    category:
      | "OTHER"
      | "CANCELLATION"
      | "CHANGE"
      | "NO_SHOW"
      | "ADVANCE_PURCHASE"
      | "MINIMUM_STAY";
    exactCopy: string;
  }[];
  flightIndex?: string;
  inbound?: SegmentDetailFlightLeg[];
  outbound?: SegmentDetailFlightLeg[];
  passengers?: {
    count: number;
    totalMinor: number | null;
    type: "ADULT" | "CHILD" | "INFANT";
  }[];
  policies?: {
    allowed: boolean | null;
    deadline: string | null;
    kind:
      | "CANCELLATION"
      | "CHANGE"
      | "DEPOSIT"
      | "GUARANTEE"
      | "NO_SHOW"
      | "PAY_AT_PROPERTY";
    penalties: {
      amount: {
        amountMinor: number;
        currency: string;
      } | null;
    }[];
  }[];
  priceSnapshot?: {
    baseMinor: number | null;
    currency: string;
    discounts: {
      amountMinor: number;
    }[];
    fees: {
      amountMinor: number;
    }[];
    taxes: {
      amountMinor: number;
    }[];
  };
  rules?: {
    cancellation: SegmentDetailStoredFareRule;
    change: SegmentDetailStoredFareRule;
    afterDeparture?: {
      cancellation: SegmentDetailStoredFareRule;
      change: SegmentDetailStoredFareRule;
    };
  };
  ticketingDeadline?: string | null;
};

/** In place of `BaggageSize`. */
export type SegmentDetailBaggageSize = {
  dimensions: number[] | null;
  linear: number | null;
  unit: "CM" | "IN";
};

/** In place of `BaggageWeight`. */
export type SegmentDetailBaggageWeight = {
  unit: "KG" | "LB";
  value: number;
};

/** In place of `FlightItinerary`. */
export type SegmentDetailTripFlightLeg = {
  departingAt: string;
  destination: SegmentDetailLocation;
  legId?: string;
  origin: SegmentDetailLocation;
  providerSegmentReference?: string;
};

/** In place of `FlightMeal`. */
export type SegmentDetailFlightMeal =
  | "NONE"
  | "BREAKFAST"
  | "DINNER"
  | "FOR_PURCHASE"
  | "LUNCH"
  | "MEAL"
  | "REFRESHMENTS"
  | "SNACK";

/** In place of `FlightItinerary`. */
export type SegmentDetailFlightLeg = {
  arrivingAt: string | null;
  departingAt: string;
  destination: SegmentDetailPlace;
  origin: SegmentDetailPlace;
  aircraft?: string | null;
  baggage?: {
    passengerReference: string;
    pieces: number | null;
    status: "AVAILABLE" | "NOT_REQUESTED" | "NOT_SUPPORTED";
    type: "CHECKED" | "CARRY_ON";
    weight: {
      unit: "KG" | "LB";
      value: number;
    } | null;
    description?: string | null;
    size?: {
      dimensions: number[] | null;
      linear: number | null;
      unit: "CM" | "IN";
    } | null;
  }[];
  brand?: {
    name: string;
  } | null;
  cabin?: "BUSINESS" | "ECONOMY" | "FIRST" | "PREMIUM_ECONOMY";
  duration?: string | null;
  explicitNoFlightNumber?: boolean | null;
  fareBasisCode?: string | null;
  hiddenStops?: {}[];
  legId?: string;
  marketingCarrier?: {
    iataCode: string | null;
    name: string | null;
    logoSymbolUrl?: string | null;
  };
  marketingCarrierFlightNumber?: string | null;
  operatingCarrier?: {
    iataCode: string | null;
    name: string | null;
    logoSymbolUrl?: string | null;
  };
  operatingCarrierFlightNumber?: string | null;
  providerSegmentReference?: string;
};

/** In place of `ItineraryCarRentalSegment`. */
export type SegmentDetailCarRental = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  dropoff: SegmentDetailPlace;
  pickup: SegmentDetailPlace;
  amenities?: string[];
  title?: string | null;
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
  carType?: string;
  engine?: "ELECTRIC" | "HYBRID" | "GASOLINE" | "DIESEL";
  insurance?: string;
  model?: string;
  transmission?: "MANUAL" | "AUTOMATIC";
};

/** In place of `ItineraryCruiseSegment`. */
export type SegmentDetailCruise = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  departureLocation: SegmentDetailPlace;
  amenities?: string[];
  title?: string | null;
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
  arrivalDateTime?: string;
  arrivalLocation?: SegmentDetailPlace;
  departureDateTime?: string;
  stop?: SegmentDetailPlace[];
  suites?: {
    adults?: number | null;
    beds?: string[];
    children?: number | null;
    name?: string | null;
    policies?: {
      breakfast?: string | null;
      deadline?: string | null;
      refund?: string | null;
    } | null;
  }[];
};

/** In place of `ItineraryLodgingSegment`. */
export type SegmentDetailLodging = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  checkinDate: string;
  checkoutDate: string;
  lodge: {
    name: string;
    rooms?:
      | {
          adults?: number;
          amenities?: string[];
          beds?: string[];
          category?: string | null;
          children?: number | null;
          confirmationNumber?: string | null;
          description?: string | null;
          gdslocator?: string | null;
          image?: string | null;
          name?: string | null;
          policies?: {
            breakfast?: string | null;
            deadline?: string | null;
            refund?: string | null;
            summary?: string | null;
          } | null;
          ratePlanCode?: string | null;
        }[]
      | null;
    stars?: number;
  };
  amenities?: string[];
  title?: string | null;
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
  commercialSnapshot?: {
    calculationInputs: {
      [key: string]: string | number | boolean | null;
    };
    expectedAdvisorEarning: {
      amountMinor: number;
      currency: string;
    } | null;
    expectedSupplierCommission: {
      amountMinor: number;
      currency: string;
    } | null;
  };
};

/** In place of `ItineraryRestaurantSegment`. */
export type SegmentDetailRestaurant = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  amenities?: string[];
  title?: string | null;
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
};

/** In place of `ItinerarySegmentBase`. */
export type SegmentDetailSegmentBase = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  advisorInsights?: string | null;
  amenities?: string[];
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  location?: SegmentDetailPlace | null;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  title?: string | null;
  updatedAt?: string;
};

/** In place of `ItineraryTransportationSegment`. */
export type SegmentDetailTransportation = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  amenities?: string[];
  title?: string | null;
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
  arrivalDateTime?: string;
  arrivalLocation?: SegmentDetailPlace;
  departureDateTime?: string;
  departureLocation?: SegmentDetailPlace;
};

/** In place of `ItineraryCustomSegment`. */
export type SegmentDetailCustom = {
  id: string;
  type:
    | "flight"
    | "lodging"
    | "car_rental"
    | "transportation"
    | "cruise"
    | "restaurant"
    | "activity"
    | "custom";
  title: string;
  amenities?: string[];
  location?: SegmentDetailPlace | null;
  advisorInsights?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  attachments?:
    | {
        url?: string;
      }[]
    | null;
  countTravelers?: number;
  createdAt?: string;
  createdBy?: string;
  currency?: string;
  details?: string | null;
  endDateTime?: string | null;
  groupId?: string;
  hash?: string;
  images?:
    | {
        url?: string;
      }[]
    | null;
  isOnSitePayment?: boolean;
  lastModifiedBy?: string;
  metadata?: {
    [key: string]: unknown;
  };
  price?: number;
  priceInUSD?: number | null;
  rate?: number | null;
  startDateTime?: string;
  updatedAt?: string;
};

/** In place of `ItinerarySegment`. */
export type SegmentDetailSegment =
  | SegmentDetailActivity
  | SegmentDetailFlight
  | SegmentDetailLodging
  | SegmentDetailCarRental
  | SegmentDetailRestaurant
  | SegmentDetailTransportation
  | SegmentDetailCruise
  | SegmentDetailCustom;

/** In place of `Location`. */
export type SegmentDetailLocation = {
  address?: string | null;
  city?: string | null;
  country?: string;
  fullAddress?: string;
  iataCode?: string | null;
  latitude?: number;
  longitude?: number;
  name?: string;
  state?: string | null;
};

/** In place of `BookingProduct`. */
export type SegmentDetailRoomOffer = {
  convertedRate: {
    currency: string;
    finalPrice: number;
    breakdown?: {
      basePrice: number;
      taxesAndFees: number;
    };
    cashback?: {
      amount: number;
    };
    commission?: {
      amount: number;
      isCommissionable: boolean;
    };
  };
  policies: {
    cancellation: {
      isCancellable: boolean | null;
      deadline?: string | null;
      description?: string | null;
    };
  };
  rate: {
    currency: string;
    finalPrice: number;
    breakdown?: {
      basePrice: number;
      taxesAndFees: number;
    };
    cashback?: {
      amount: number;
    };
    commission?: {
      amount: number;
      isCommissionable: boolean;
    };
  };
  rooms: SegmentDetailRoomDetails[];
  status: {
    isRefundable: boolean;
  };
  breakfastIncluded?: boolean | null;
  isPrepaidRate?: boolean;
};

/** In place of `RoomDetails`. */
export type SegmentDetailRoomDetails = {
  bedTypes: string[];
  description: string;
  name: string | null;
  bookingRequirements?: {
    membership: {
      programName: string | null;
    } | null;
    acceptedCardCodes: string[] | null;
  };
  additionalDetails?: {
    [key: string]: unknown;
  };
  amenities?: string[];
  breakfastIncluded?: boolean;
  category?: string;
  id?: string;
  images?: string[];
  occupancy?: {
    maxOccupancy?: number;
  } | null;
  ratePlanClientId?: string | null;
  ratePlanCode?: string | null;
  roomsLeft?: number | null;
};

/** In place of `Room`. */
export type SegmentDetailRoom = {
  adults?: number;
  amenities?: string[];
  beds?: string[];
  category?: string | null;
  children?: number | null;
  confirmationNumber?: string | null;
  description?: string | null;
  gdslocator?: string | null;
  image?: string | null;
  name?: string | null;
  policies?: {
    breakfast?: string | null;
    deadline?: string | null;
    refund?: string | null;
    summary?: string | null;
  } | null;
  ratePlanCode?: string | null;
};

/** In place of `Hotel`. */
export type SegmentDetailHotel = {
  duration: number;
  contact?: {
    email?: string | null;
    fax?: string | null;
    phone?: string | null;
    website?: string | null;
  };
};

export type SegmentDetailHotelProductSnapshot = {
  kind: "HOTEL";
};

export type SegmentDetailFlightProductSnapshot = {
  kind: "FLIGHT";
  slices: SegmentDetailFlightSliceSnapshot[];
};

export type SegmentDetailCarRentalProductSnapshot = {
  kind: "CAR_RENTAL";
};

export type SegmentDetailInsuranceProductSnapshot = {
  kind: "INSURANCE";
};

export type SegmentDetailDirectProductSnapshot = {
  kind: "PLANNING_FEE" | "EXTRA_PAYMENT";
};

export type SegmentDetailParticipantRequirements = {
  slots: SegmentDetailParticipantSlotRequirement[];
};

export type SegmentDetailHotelMembershipSummary = {
  chainCode: string;
  maskedNumber: string;
  programName: string | null;
};

export type SegmentDetailPaymentTerms = {
  holdExpiresAt: string | null;
};

export type SegmentDetailPriceComponent = {
  amountMinor: number;
};

export type SegmentDetailRecordedOrderResource = {
  entryMethod: "MANUAL" | "IMPORT";
};

export type SegmentDetailFlightSegment = {
  aircraft: {
    name: string;
  } | null;
  arrival: {
    airport: {
      city: string;
      iataCode: string;
      name: string;
    };
    at: string;
    localDateTime: string;
    terminal: string | null;
  };
  departure: {
    airport: {
      iataCode: string;
      name: string;
    };
    at: string;
    localDateTime: string;
    terminal: string | null;
  };
  durationMinutes: number;
  fare: {
    bookingCode: string | null;
    brand: {
      code: string;
      name: string;
    } | null;
    cabin: "BUSINESS" | "ECONOMY" | "FIRST" | "PREMIUM_ECONOMY";
    checkedBaggageIncluded?: boolean | null;
    checkedBaggagePieces: number | null;
    fareBasisCode: string | null;
    meals?: SegmentDetailFlightMeal[];
    seatsLeft?: number | null;
  };
  flightNumber: string;
  hiddenStops: {
    airport: {
      iataCode: string;
      name: string;
    };
    durationMinutes: number;
  }[];
  marketingCarrier: {
    code: string;
    logoAssetReference: string | null;
    name: string;
  };
  operatingCarrier: {
    code: string;
    name: string;
  } | null;
  operatingFlightNumber: string | null;
  segmentReference: string;
};

export type SegmentDetailMoney = {
  amountMinor: number;
  currency: string;
};

export type SegmentDetailFlightSliceSnapshot = {
  durationMinutes: number;
  legs: SegmentDetailFlightLegSnapshot[];
  sliceId: string;
};

export type SegmentDetailParticipantSlotRequirement = {
  ageBands?: {
    count: number;
    type: "ADULT" | "CHILD" | "INFANT";
  }[];
  role: "DRIVER" | "GUEST" | "INSURED" | "PAYER" | "TRAVELER";
};

export type SegmentDetailFlightLegSnapshot = {
  aircraft: {
    code: string;
    name: string | null;
  } | null;
  arrival: SegmentDetailFlightEndpointSnapshot;
  baggage: SegmentDetailFlightBaggageSnapshot[];
  bookingClass: string | null;
  cabin: "BUSINESS" | "ECONOMY" | "FIRST" | "PREMIUM_ECONOMY";
  departure: SegmentDetailFlightEndpointSnapshot;
  durationMinutes: number;
  fareBasisCode: string | null;
  hiddenStops: SegmentDetailFlightHiddenStopSnapshot[];
  legId: string;
  marketingCarrier: SegmentDetailFlightCarrierSnapshot;
  marketingFlightNumber: string;
  operatingCarrier: SegmentDetailFlightCarrierSnapshot | null;
  operatingFlightNumber: string | null;
};

export type SegmentDetailFlightEndpointSnapshot = {
  localDateTime: string;
};

export type SegmentDetailFlightBaggageSnapshot = {
  pieces: number | null;
  type: "CHECKED" | "CARRY_ON";
};

export type SegmentDetailFlightHiddenStopSnapshot = {};

export type SegmentDetailFlightCarrierSnapshot = {
  code: string;
  name: string | null;
};

export interface SegmentDetailPlace {
  address?: string | null;
  city?: string | null;
  country?: string;
  fullAddress?: string;
  iataCode?: string | null;
  latitude?: number;
  longitude?: number;
  name?: string;
  state?: string | null;
}

export interface SegmentDetailMoneyRange {
  currency: string;
  maximumAmountMinor: number;
  minimumAmountMinor: number;
}

export interface SegmentDetailStoredFareRule {
  allowed: boolean | null;
  penalty: {
    amountMinor: number;
    currency: string;
  } | null;
  summary: string | null;
  penaltyRange?: SegmentDetailMoneyRange | null;
}

export interface SegmentDetailFareRule {
  allowed: boolean | null;
  penalty: SegmentDetailMoney | null;
  penaltyRange?: SegmentDetailMoneyRange | null;
  summary: string | null;
}
