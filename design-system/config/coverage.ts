export interface Exclusion {
  name: string;
  /** Why no preview card shows it: at least a sentence, checked by the build. */
  reason: string;
}

/** Exported components without a card. */
export const componentExclusions: Exclusion[] = [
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
