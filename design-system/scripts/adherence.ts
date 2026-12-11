import { forbiddenElements } from "../config/adherence.ts";
import { groupOf } from "./cards.ts";
import type { CssResult } from "./css.ts";

/** Corner radii the kit uses as literals; anything else reads as invented. */
const RADII = "0|4|6|8|12|16|20|24|999";

/**
 * The lint Claude Design runs on a mock: oxlint rules, and in `x-omelette` the
 * tokens and fonts it may use. Same shape as the export Claude Design wrote.
 * One rule holds one severity, so the 4px grid lives in the guidance only.
 */
export const buildAdherence = (css: CssResult) => ({
  plugins: ["react", "import"],
  rules: {
    "no-restricted-syntax": [
      "error",
      {
        message:
          "Raw hex colour: use a token, var(--…). The strongest text is var(--highlight).",
        selector: String.raw`Literal[value=/#[0-9a-fA-F]{3,8}\b/]`,
      },
      {
        message:
          "Raw hex colour: use a token, var(--…). The strongest text is var(--highlight).",
        selector: String.raw`TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\b/]`,
      },
      {
        message:
          "Named colour: use var(--highlight) for black and var(--bgPrimary) for white.",
        selector: String.raw`Literal[value=/^(black|white)$/]`,
      },
      {
        message: `Radius off the kit's scale (${RADII.replaceAll("|", ", ")}): use one of them or var(--nicerRadiusS/M/L).`,
        selector: String.raw`Property[key.name=/[rR]adius$/] > Literal[value=/^(?!(?:${RADII})(?:px)?$)/]`,
      },
      {
        message: `Radius off the kit's scale (${RADII.replaceAll("|", ", ")}): use one of them or var(--nicerRadiusS/M/L).`,
        selector: String.raw`Literal[value=/border-radius\s*:\s*(?!(?:${RADII})px|var\()/]`,
      },
      {
        message: `Font not in the design system. Available: ${css.fonts.join(", ")}.`,
        selector: String.raw`Literal[value=/font-family\s*:\s*(?!['"]?(?:${css.fonts.join("|")}))/i]`,
      },
    ],
    "react/forbid-elements": [
      "error",
      {
        forbid: forbiddenElements.map(({ element, message }) => ({
          element,
          message,
        })),
      },
    ],
  },
  "x-omelette": {
    components: {},
    fontFamilies: css.fonts,
    tokenKinds: Object.fromEntries(
      css.tokens.map((token) => {
        const group = groupOf(token.name);

        return [
          token.name,
          group === "radius"
            ? "radius"
            : group === "easing"
              ? "other"
              : "color",
        ];
      })
    ),
    tokens: css.tokens.map((token) => token.name),
  },
});
