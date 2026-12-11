/**
 * The common answers the profile's free-text fields suggest as they are
 * typed; any other answer is still taken as typed.
 */

/** The animals people travel with most. */
export const PET_KINDS = [
  "Dog",
  "Cat",
  "Bird",
  "Rabbit",
  "Ferret",
  "Guinea pig",
  "Hamster",
  "Turtle",
  "Fish",
] as const;

/**
 * The special meals airlines serve, by the IATA code a booking sends them
 * with.
 */
export const MEAL_LABELS: Record<string, string> = {
  AVML: "Asian vegetarian",
  BBML: "Baby",
  BLML: "Bland",
  CHML: "Child",
  DBML: "Diabetic",
  FPML: "Fruit platter",
  GFML: "Gluten-free",
  HNML: "Hindu",
  KSML: "Kosher",
  LCML: "Low calorie",
  LFML: "Low fat",
  LSML: "Low salt",
  MOML: "Muslim",
  NLML: "Low lactose",
  RVML: "Raw vegetarian",
  SFML: "Seafood",
  VGML: "Vegan",
  VJML: "Jain vegetarian",
  VLML: "Vegetarian (milk and eggs)",
  VOML: "Oriental vegetarian",
};

/** The rooms hotels sell under these names, whatever the chain. */
export const ROOM_TYPES = [
  "Standard",
  "Superior",
  "Deluxe",
  "Junior suite",
  "Suite",
  "Family room",
  "Connecting rooms",
  "Accessible room",
  "Club or executive floor",
  "Ocean view",
  "City view",
  "Garden view",
  "Villa",
] as const;

/** Hotel brands travelers ask for by name. */
export const HOTEL_BRANDS = [
  "Aman",
  "Belmond",
  "Conrad",
  "Fairmont",
  "Four Seasons",
  "Hilton",
  "Hyatt",
  "InterContinental",
  "JW Marriott",
  "Kimpton",
  "Mandarin Oriental",
  "Marriott",
  "Park Hyatt",
  "Rosewood",
  "Shangri-La",
  "Six Senses",
  "Sofitel",
  "St. Regis",
  "The Peninsula",
  "The Ritz-Carlton",
  "W Hotels",
  "Waldorf Astoria",
] as const;

/**
 * Airlines, hotel chains and car rental companies by the code reservations
 * name them with, for a loyalty program's brand. A hotel chain carries the
 * program its members' number belongs to (a Ritz-Carlton stay earns
 * Marriott Bonvoy), and the chains follow each other by program. Airlines
 * are the ones offered before anything is typed; the search finds the rest.
 */
export const PROGRAM_BRANDS: Record<
  "AIRLINE" | "CAR" | "HOTEL",
  { code: string; name: string; program?: string }[]
> = {
  AIRLINE: [
    { code: "AA", name: "American Airlines" },
    { code: "DL", name: "Delta Air Lines" },
    { code: "UA", name: "United Airlines" },
    { code: "AS", name: "Alaska Airlines" },
    { code: "B6", name: "JetBlue" },
    { code: "WN", name: "Southwest Airlines" },
    { code: "AC", name: "Air Canada" },
    { code: "AM", name: "Aeroméxico" },
    { code: "CM", name: "Copa Airlines" },
    { code: "AV", name: "Avianca" },
    { code: "LA", name: "LATAM Airlines" },
    { code: "BA", name: "British Airways" },
    { code: "IB", name: "Iberia" },
    { code: "AF", name: "Air France" },
    { code: "KL", name: "KLM" },
    { code: "LH", name: "Lufthansa" },
    { code: "LX", name: "SWISS" },
    { code: "TK", name: "Turkish Airlines" },
    { code: "EK", name: "Emirates" },
    { code: "QR", name: "Qatar Airways" },
    { code: "EY", name: "Etihad Airways" },
    { code: "SQ", name: "Singapore Airlines" },
    { code: "CX", name: "Cathay Pacific" },
    { code: "NH", name: "ANA" },
    { code: "JL", name: "Japan Airlines" },
    { code: "QF", name: "Qantas" },
  ],
  CAR: [
    { code: "AL", name: "Alamo" },
    { code: "ZI", name: "Avis" },
    { code: "ZD", name: "Budget" },
    { code: "ZR", name: "Dollar" },
    { code: "ET", name: "Enterprise" },
    { code: "EP", name: "Europcar" },
    { code: "ZE", name: "Hertz" },
    { code: "ZL", name: "National" },
    { code: "SX", name: "Sixt" },
    { code: "ZT", name: "Thrifty" },
  ],
  HOTEL: [
    { code: "MC", name: "Marriott", program: "Marriott Bonvoy" },
    { code: "SI", name: "Sheraton", program: "Marriott Bonvoy" },
    { code: "XR", name: "St. Regis", program: "Marriott Bonvoy" },
    { code: "RZ", name: "The Ritz-Carlton", program: "Marriott Bonvoy" },
    { code: "WH", name: "W Hotels", program: "Marriott Bonvoy" },
    { code: "WI", name: "Westin", program: "Marriott Bonvoy" },
    { code: "HH", name: "Hilton", program: "Hilton Honors" },
    { code: "CN", name: "Conrad", program: "Hilton Honors" },
    { code: "DT", name: "DoubleTree by Hilton", program: "Hilton Honors" },
    { code: "HX", name: "Hampton by Hilton", program: "Hilton Honors" },
    { code: "WA", name: "Waldorf Astoria", program: "Hilton Honors" },
    { code: "HY", name: "Hyatt", program: "World of Hyatt" },
    { code: "IC", name: "InterContinental", program: "IHG One Rewards" },
    { code: "CP", name: "Crowne Plaza", program: "IHG One Rewards" },
    { code: "HI", name: "Holiday Inn", program: "IHG One Rewards" },
    { code: "KC", name: "Kimpton", program: "IHG One Rewards" },
    { code: "FA", name: "Fairmont", program: "ALL Accor" },
    { code: "NV", name: "Novotel", program: "ALL Accor" },
    { code: "SB", name: "Sofitel", program: "ALL Accor" },
    { code: "BW", name: "Best Western", program: "Best Western Rewards" },
    { code: "FS", name: "Four Seasons" },
    { code: "LW", name: "Loews", program: "Loews YOU First" },
    { code: "MO", name: "Mandarin Oriental", program: "Fans of M.O." },
    { code: "OM", name: "Omni", program: "Omni Select Guest" },
    { code: "RD", name: "Radisson", program: "Radisson Rewards" },
    { code: "WY", name: "Wyndham", program: "Wyndham Rewards" },
  ],
};

/**
 * Chain codes a program's hotels come with beyond the brands above: a member
 * rate at an Autograph Collection hotel ("AK") takes a Marriott Bonvoy
 * number. Marriott's are the chains its Luminous and STARS programs list
 * (the booking service's rate-code-amenities.json).
 */
export const HOTEL_PROGRAM_CHAINS: Record<string, readonly string[]> = {
  "Marriott Bonvoy": [
    "AC",
    "AK",
    "BG",
    "BR",
    "CY",
    "DE",
    "EB",
    "EE",
    "ET",
    "FN",
    "GE",
    "OX",
    "PR",
    "RC",
    "TO",
    "VC",
    "XV",
  ],
};

/** The loyalty program a hotel chain's member rates take, if known. */
export const hotelProgramOf = (chainCode: string): string | null =>
  PROGRAM_BRANDS.HOTEL.find((brand) => brand.code === chainCode)?.program ??
  Object.entries(HOTEL_PROGRAM_CHAINS).find(([, codes]) =>
    codes.includes(chainCode)
  )?.[0] ??
  null;

/**
 * Cruise lines and rail operators travelers have programs with, offered as
 * the program's name is typed; any other name is still taken as typed.
 */
export const PROGRAM_NAMES: Record<"CRUISE" | "RAIL", readonly string[]> = {
  CRUISE: [
    "Azamara",
    "Carnival Cruise Line",
    "Celebrity Cruises",
    "Cunard",
    "Disney Cruise Line",
    "Explora Journeys",
    "Holland America Line",
    "MSC Cruises",
    "Norwegian Cruise Line",
    "Oceania Cruises",
    "Princess Cruises",
    "Regent Seven Seas Cruises",
    "Royal Caribbean",
    "Seabourn",
    "Silversea",
    "The Ritz-Carlton Yacht Collection",
    "Viking",
    "Virgin Voyages",
    "Windstar Cruises",
  ],
  RAIL: [
    "Amtrak",
    "Deutsche Bahn",
    "Eurostar",
    "Italo",
    "Japan Rail",
    "Renfe",
    "SNCF",
    "Swiss Federal Railways",
    "Trenitalia",
    "VIA Rail Canada",
  ],
};
