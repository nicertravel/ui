export interface RateProgramme {
  readonly code: string;
  readonly name: string;
}

/**
 * Avenue Two Travel's rate codes as loaded in its own PCC (HIC table, C1BI).
 * Only a2 searches its PCC, so only a2 names rates with them.
 */
const A2_PROGRAMMES: Readonly<Record<string, string>> = {
  A2C: "Avenue Two Corporate",
  A2T: "Avenue Two Rates",
  A72: "Marriott",
  AOM: "ABC Premier Privileges",
  API: "Virtuoso Properties",
  AR7: "Array Architects",
  BC9: "Belmond",
  C16: "The 1916 Company",
  CDH: "Design Hotels Collective",
  CG6: "B Signature",
  CN6: "Conde Nast",
  CUB: "B Signature",
  DCD: "Dorchester Collection Diamond Club",
  DMD: "B Signature Diamond",
  E8B: "Elite Club Leading Hotels",
  FAC: "Fan Club China",
  FAN: "Mandarin Fan Club",
  GMM: "Gemini Bakery Equipment",
  GXM: "Maybourne Exclusive Rates",
  H01: "Hyatt Prive",
  JEA: "The 1916 Company",
  JPL: "Jumeirah",
  JTS: "Travel Store",
  KEJ: "Kempinski",
  L3T: "Elite Division",
  L72: "Luminous",
  L7W: "Luminous",
  LAO: "Luxury Agent Commission",
  LUX: "Luxury Escapes Marriott Bonvoy",
  LX8: "IHG Luxury",
  OBP: "Belmond",
  OKT: "Oetker Collection",
  OWZ: "Relais and Chateaux",
  PEA: "Pearl Partners",
  PJ8: "Peninsula PenClub Program",
  PP6: "FS Preferred Partner",
  PPR: "Pan Pacific",
  PRT: "Protravel International",
  PUF: "Preferred Hotels",
  RH4: "RHG Privilege Program",
  RQ5: "Rocco Forte VIP",
  RQ6: "Langham Couture Program",
  RW1: "Rosewood",
  S72: "Stars",
  SOU: "Soulmates",
  STP: "Accor",
  STS: "Accor",
  THR: "Thorrate",
  THX: "Thorrate",
  // Its HIC name is "Travel Leaders Worldwide Program"; a2's advisors know
  // it as TravelWits shows it.
  TL7: "Internova Worldwide",
  TLC: "Shangri La",
  TRE: "Trump Elite Partner",
  TSR: "Travel Store",
  TZL: "TZEL IHG LuxLife",
  V55: "Villanova",
  VMC: "Virtuoso Exclusive Offers",
  W4U: "TLG Select Wellness",
  W9E: "SLH Within",
  WJZ: "Deluxe Network 10",
  WMP: "Impresario",
  X0Z: "Stay Longer and Save More",
  X2T: "Select by Internova",
  XAY: "Stay Longer Save More",
  XLO: "IHG Destined",
  XNZ: "Instem",
  XT8: "Deluxe Network 15pct Off",
  Y3L: "Luxury Agent Commission",
  Y45: "Marriott Member Rate Access STZ",
  Y6Q: "The Set by Invitation",
  Z15: "Cheval Blanc St Barth",
};

/**
 * What an a2 search asks Sabre for. Sabre answers nothing once a search names
 * more than eight rate codes, so these are the eight that reach the most
 * hotels: A2T is a chain table that Sabre resolves to each chain's own
 * programme (Four Seasons PP6, Hyatt H01, Rosewood RW1, …).
 */
const A2_SEARCH_CODES = [
  "A2T",
  "A2C",
  "API",
  "VMC",
  "TL7",
  "X2T",
  "W4U",
  "E8B",
] as const;

/**
 * The negotiated programmes an advisor sells on — Internova SELECT, Smith,
 * STEP. Searching without them returns public rates only, and the commission
 * goes with them.
 */
export const defaultRateCodes = (
  companyName: string | null | undefined
): string[] =>
  companyName === "itk"
    ? ["NXX", "X7T", "DLX"]
    : companyName === "a2"
      ? [...A2_SEARCH_CODES]
      : ["X2T", "W4U", "NXX", "DLX", "4F3"];

/** The name a company's own rate code table gives a code, when it has one. */
export const companyProgrammeName = (
  code: string,
  companyName: string | null | undefined
): string | undefined =>
  companyName === "a2" ? A2_PROGRAMMES[code.toUpperCase()] : undefined;

/** The negotiated programmes every company sells on, by code. */
const SHARED_PROGRAMMES: Readonly<Record<string, string>> = {
  NXX: "Mr and Mrs Smith",
  W4U: "Internova SELECT",
  X2T: "SELECT Hotels & Resorts by Internova",
  X7T: "SELECT by Internova",
};

/**
 * A rate code's programme, by name, as the company's advisors know it: its
 * own rate code table's first, then the shared programmes'. None for a
 * code no table names (a hotel's own rate code, like SBIWB).
 */
export const programmeNameOf = (
  code: string,
  companyName: string | null | undefined
): string | undefined => {
  const key = code.toUpperCase();
  const own = companyProgrammeName(key, companyName);

  if (own) {
    return own;
  }

  if (key === "DLX") {
    return companyName === "itk" ? "Pro" : "Preferred Partners";
  }

  return SHARED_PROGRAMMES[key];
};

/**
 * The programmes a company's advisors toggle in hotel filters, when the
 * company has its own; null keeps the shared switches.
 */
export const companyFilterProgrammes = (
  companyName: string | null | undefined
): readonly RateProgramme[] | null =>
  companyName === "a2"
    ? A2_SEARCH_CODES.map((code) => ({
        code,
        name: A2_PROGRAMMES[code] ?? code,
      }))
    : null;
