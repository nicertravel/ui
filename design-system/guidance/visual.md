## Visual rules

Quiet, editorial and grayscale first. Colour carries meaning; the layout carries the rest.

### Colour

- Semantic tokens first: `--bgPrimary`, `--bgSoft`, `--bgMedium`, `--bgHard` for surfaces; `--textNormal`, `--textSoft` and `--highlight` for text; `--borderSoft`, `--borderMedium`, `--borderHard`, `--borderHighlight` for lines. They flip under `.dark`.
- The ramps (`--gray50` to `--gray900`, `--gold50` to `--gold900`, `--positive*`, `--warning*`, `--negative*`) are the same in both themes: reach for one only when no semantic token fits.
- Status colour is for status: `--textPositive` and `--bgPositive` for done and progress, `--textWarning` and `--bgWarning` for pending, `--textNegative` and `--bgNegative` for errors. Always with a label or an icon, never colour alone.
- Accents for a current step or a selection are tonal grays of the same black. Gold is for pinned and favourite marks and the dark payment banner (`--gold900`).
- `--brandBg`, `--brandHighlight` and `--brandShadow` are set per agency: the primary button's fill, text and hover shadow. A screen travelers see never shows Nicer's own mark in an agency's place; empty slots get neutral tonal glyphs.
- Each segment type has a pair, `--{type}Dark` for its icon and text and `--{type}Light` for its fill: `--flightDark` and `--flightLight`, `--lodgingDark` and `--lodgingLight`, and so on for activity, car_rental, cruise, transportation, restaurant, insurance and custom.
- Charts use `--chart1` to `--chart6` in that order: a series keeps its colour, never cycle.
- No gradients, no patterns, no backdrop blur on surfaces.

### Type

| Class | Size / line height | Use |
| --- | --- | --- |
| `t-xxxl` | 56 / 96 | hero, rare |
| `t-xxl` | 48 / 80 | hero, rare |
| `t-xl` | 32 / 56 | large display |
| `t-l` | 28 / 48 | large headings |
| `t-m` | 24 / 40 | page titles, modal headings |
| `t-s` | 16 / 28 | section headings |
| `t-xs` | 14 / 24 | body, descriptions, field text |
| `t-xxs` | 12 / 20 | labels, captions, metadata: the floor for UI text |
| `t-xxxs` | 10 / 16 | badges only |

Inter for everything. The Seasons (`.brand`) only for a wordmark or an editorial heading a design calls for. A number that changes in place (a countdown, a running total) keeps one width: tabular digits and a `min-width` for its widest value.

### Shape, depth and motion

- **Spacing** sits on a 4px grid: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Rows of fields are 32px apart.
- **Radius:** 4 tags, 8 fields and small items, 12 inner cards and toggles, 16 menus and search bars, 20 cards and `Dialog`, 24 `Modal`, 999 pills. Where an agency theme may restyle a corner, use `--nicerRadiusS`, `--nicerRadiusM` or `--nicerRadiusL`.
- **Cards:** 1px `--borderSoft`, 20px radius, `--bgPrimary`, and the one card shadow `0 20px 20px -10px rgba(0, 0, 0, .05)`, `.15` on hover. No other shadows.
- **Borders** are 1px. Focus is a 2px ring, never the browser's blue.
- **Motion:** `--easeOutExpo` for panels and content, `--easeOutBack` for overlays and knobs; 150ms for hover, 300ms for layout, 600ms for a drawer or a toast coming in.
- **Page width:** settings, saved items and statements sit in a 1000px column, centred.
