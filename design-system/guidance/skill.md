---
name: nicer-design
description: Designs Nicer screens, mocks, prototypes and slides with the real @nicertravel/ui {{version}} kit, its tokens, type, icons and React components. Use for any Nicer mock or artifact, or to review a design against the design system. Not for production code in the Nicer repositories, which follows the nicer-frontend skill there.
user-invocable: true
---

# Nicer design system {{version}}

Generated from `nicertravel/ui` {{version}} by its release. Every token, class, icon and component named in these files exists in that version; nothing here is drawn by hand.

## Start here

1. Read `README.md`: the voice, the visual rules, the product patterns and how to load the kit in an artifact.
2. Build with the real components. `kit.js` puts every `@nicertravel/ui` export on `window.NicerUI` and injects `kit.css`, which carries the tokens, the `.ui-*` classes, the fonts and the icons.
3. Look at the card for each component in `preview/` before using it, and copy its props.
4. Never imitate a component with your own markup or CSS: a mock built from the kit is already the code a developer will ship.

## Files

| File | What it holds |
| --- | --- |
| `kit.js` | the {{componentCount}} components, React and the helpers on `window.NicerUI` |
| `kit.css` | every style of the kit, with fonts, icons and images embedded |
| `tokens.css`, `tokens.json` | the {{tokenCount}} tokens, light and dark |
| `components.md`, `components.json` | each component's own props and what it is for |
| `icons.json` | the {{iconCount}} icon names |
| `classes.json` | the `.ui-*` classes and the components that render them |
| `preview/` | one card per foundation and component |
| `_adherence.oxlintrc.json` | the lint a mock must pass: colours from tokens, radii on the kit's scale |

## The rules that matter most

- Colour comes from a token, never a hex: `var(--highlight)` is the strongest text, not `black`.
- Type comes from a `t-*` class (`t-xxxs` to `t-xxxl`); Inter everywhere, The Seasons only through `.brand` where a design shows it.
- Icons are `<Icon name="…" />` or `<i class="ui-icon icon-…"></i>`; never an emoji or a hand-drawn SVG.
- Copy is sentence case, terse and works for advisors and travelers alike.
