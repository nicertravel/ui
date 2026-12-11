# Design system bundle

This folder generates `dist/design-system/`: the Nicer design system that Claude reads to make mocks, built from this repository's own code. It ships inside the npm package, so every version of `@nicertravel/ui` carries the design system that matches it, served at `https://cdn.jsdelivr.net/npm/@nicertravel/ui@<version>/dist/design-system/`.

```sh
vp run design-system                     # builds dist/design-system as 0.0.0-dev
vp run design-system --version 1.7.0     # what the release runs, with its version
```

Open `dist/design-system/index.html` to see every card, with a dark mode toggle.

## What it generates

| File | From |
| --- | --- |
| `kit.css` | `src/styles/styles.sass` compiled, with the reset, fonts, icons and images inlined |
| `kit.js` | `src/index.ts`, React, React DOM and styled-components in one script on `window.NicerUI` (`kit/entry.tsx`) |
| `tokens.css`, `tokens.json` | the custom properties of `:root` and `.dark`, grouped by `config/token-groups.ts` |
| `components.md`, `components.json` | each export's own props and JSDoc, read with the TypeScript API |
| `icons.json`, `classes.json` | the `.icon-*` and `.ui-*` rules, and which components render each class |
| `preview/*.html`, `index.html` | the cards in `cards/` plus the foundation cards drawn from the tokens |
| `SKILL.md`, `README.md` | `guidance/*.md`, with the version and counts filled in |
| `_adherence.oxlintrc.json` | `config/adherence.ts` and the token list |

## When you change the kit

- **A new component:** add `cards/components/<name>.card.tsx`, or an exclusion with its reason in `config/coverage.ts`. The build fails on a component with neither.
- **A new token:** it must match a group in `config/token-groups.ts`; the build fails on one that does not.
- **A new `.ui-*` class no component renders:** show it in `cards/patterns/<name>.card.html` or exclude it in `config/coverage.ts`.
- **A renamed prop, token, class or icon:** the cards are type-checked by `vp check`, and the guidance is checked by the build: anything it names must exist in the release.

## Cards

A card is one file whose first line is its marker:

```tsx
// @dsCard group="Forms" name="Select" subtitle="Select and Autocomplete" viewport="760x260" covers="Select Autocomplete"
```

- `covers` lists the components the card shows; the card must import each of them from `@nicertravel/ui`.
- `viewport` is the frame Claude Design shows it in: the card's content must fit it, with no scroll, at that width.
- Components render through `NicerUI.render` (theme and toast host in place); `_card.css` holds the layout classes cards share, colours from tokens only.

## Releasing

semantic-release runs `vp run design-system --version <next>` in its prepare step, so the published package carries the bundle with its real version, and attaches `design-system.zip` to the GitHub release. Pull requests upload `dist/design-system` as a workflow artifact to review the gallery.

After a release, the copy Claude uses is refreshed by hand: `/design-sync` while the Claude Design project exists, or by publishing `dist/design-system/` as the Nicer design system in Claude.
