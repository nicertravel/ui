export interface TokenGroup {
  /** Stable id, used in tokens.json and the docs. */
  id: string;
  label: string;
  /** What the group is for, shown above its table. */
  note: string;
  match: RegExp;
}

/**
 * Every token in styles.sass belongs to exactly one group; the build fails on
 * a token none of these match, so a new token cannot ship undocumented.
 * Order is the order of the docs.
 */
export const tokenGroups: TokenGroup[] = [
  {
    id: "semantic",
    label: "Semantic",
    match: /^--(bg|border|text)[A-Z]|^--highlight$/,
    note: "Surfaces, borders and text. They flip in dark mode: use these before any ramp.",
  },
  {
    id: "gray",
    label: "Gray ramp",
    match: /^--gray\d+$/,
    note: "The neutral ramp the semantic tokens point to. Fixed across themes.",
  },
  {
    id: "gold",
    label: "Gold ramp",
    match: /^--gold\d+$/,
    note: "Nicer's accent: pinned and favorite marks, the dark payment banner (--gold900). Fixed across themes.",
  },
  {
    id: "brand-ramp",
    label: "Brand ramp",
    match: /^--brand\d+$/,
    note: "The agency's accent ramp. It points to gold until an agency theme overrides it.",
  },
  {
    id: "brand",
    label: "Brand slots",
    match: /^--brand[A-Z]/,
    note: "Set per agency by the host (applyCssVars): the primary button fill, its text and its hover shadow.",
  },
  {
    id: "status",
    label: "Status ramps",
    match: /^--(positive|warning|negative)\d+$/,
    note: "Tags, toasts and inline errors. Progress reads positive (green).",
  },
  {
    id: "chart",
    label: "Chart series",
    match: /^--chart\d$/,
    note: "Categorical series in fixed slot order: colour follows the entity, never cycle past slot 6.",
  },
  {
    id: "segment",
    label: "Segment colours",
    match: /^--[a-z_]+(Dark|Light)$/,
    note: "One pair per itinerary segment type: Dark for the icon and text, Light for the fill.",
  },
  {
    id: "easing",
    label: "Easings",
    match: /^--ease/,
    note: "The only two curves: easeOutExpo for panels and content, easeOutBack for overlays and knobs.",
  },
  {
    id: "radius",
    label: "Radii",
    match: /^--nicerRadius[SML]$/,
    note: "Corner radii an agency theme can override. Other radii in the kit are literal px.",
  },
];
