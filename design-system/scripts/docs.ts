import { readFileSync } from "node:fs";
import path from "node:path";

import { tokenGroups } from "../config/token-groups.ts";
import type { Card } from "./cards.ts";
import { groupOf } from "./cards.ts";
import type { CssResult, Token } from "./css.ts";
import type { Inventory } from "./inventory.ts";
import { cdnBase, paths, root } from "./paths.ts";

/** Names the old hand-made export used and the code never had. */
const RETIRED = [
  /--space-/,
  /--radius-/,
  /--shadow-/,
  /--dur-/,
  /--h-[a-z]/,
  /--overlay-/,
  /@nicer\/ui\b/,
];

/** What `kit/entry.tsx` adds to the kit's own exports on `window.NicerUI`. */
const KIT_HELPERS = [
  "KitTheme",
  "React",
  "ReactDOM",
  "injectStyles",
  "jsxRuntime",
  "render",
  "setTheme",
  "styled",
  "version",
];

const GUIDES = ["voice", "visual", "patterns", "artifacts"] as const;

export interface DocsInput {
  cards: Card[];
  css: CssResult;
  inventory: Inventory;
  version: string;
}

export interface Docs {
  "README.md": string;
  "SKILL.md": string;
  "classes.json": string;
  "components.json": string;
  "components.md": string;
  "icons.json": string;
  "tokens.css": string;
  "tokens.json": string;
}

const readGuide = (name: string) =>
  readFileSync(path.resolve(paths.guidance, `${name}.md`), "utf-8");

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => {
    const value = values[key];

    if (value === undefined) {
      throw new Error(`Unknown placeholder ${whole} in the guidance`);
    }

    return value;
  });

const kindOf = (token: Token) => {
  const group = groupOf(token.name);

  if (group === "radius") {
    return "radius";
  }

  if (group === "easing") {
    return "other";
  }

  return "color";
};

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n+/g, " ");

/**
 * Every token, class, text style, icon and component the prose names must exist in
 * this release, and none of the retired names may appear.
 */
export const checkProse = (file: string, text: string, input: DocsInput) => {
  const { css, inventory } = input;

  const tokens = new Set([
    ...css.tokens.map((token) => token.name),
    ...css.local.map((property) => property.name),
    ...css.hooks,
  ]);

  const classes = new Set(
    [...css.kitCss.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(
      (match) => match[1] ?? ""
    )
  );

  const textStyles = new Set(css.textStyles.map((style) => style.className));
  const icons = new Set(css.icons.map((icon) => icon.name));

  const exports = new Set([
    ...inventory.components.map((component) => component.name),
    ...inventory.others.map((other) => other.name),
    ...KIT_HELPERS,
  ]);

  const problems: string[] = [];

  for (const pattern of RETIRED) {
    if (pattern.test(text)) {
      problems.push(
        `names ${pattern.source.replace(/\\b|\\/g, "")}, which the code does not have`
      );
    }
  }

  for (const [, name, wildcard] of text.matchAll(/(--[A-Za-z][\w]*)(\*)?/g)) {
    if (!name) {
      continue;
    }

    const found = wildcard
      ? [...tokens].some((token) => token.startsWith(name))
      : tokens.has(name);

    if (!found) {
      problems.push(`token ${name}${wildcard ?? ""} does not exist`);
    }
  }

  for (const [, name] of text.matchAll(/`\.([a-z][\w-]*[a-z0-9])(?![\w*-])/g)) {
    if (name && !classes.has(name)) {
      problems.push(`class .${name} is not in kit.css`);
    }
  }

  for (const [, name] of text.matchAll(/\bui-([a-z][a-z0-9-]*[a-z0-9])\b/g)) {
    if (name && !classes.has(`ui-${name}`)) {
      problems.push(`class .ui-${name} is not in kit.css`);
    }
  }

  for (const [name] of text.matchAll(/\bt-x*[sml]\b/g)) {
    if (!textStyles.has(name)) {
      problems.push(`text style ${name} does not exist`);
    }
  }

  for (const [, name] of text.matchAll(/\bicon-([a-z0-9][a-z0-9-]*)/g)) {
    if (name && !icons.has(name)) {
      problems.push(`icon ${name} does not exist`);
    }
  }

  for (const [, name] of text.matchAll(
    /\b(?:icon|iconLeft)[=:]\s*"([a-z0-9-]+)"/g
  )) {
    if (name && !icons.has(name)) {
      problems.push(`icon ${name} does not exist`);
    }
  }

  for (const [, name] of text.matchAll(/`([A-Z][A-Za-z0-9]+)`/g)) {
    if (name && !exports.has(name)) {
      problems.push(`${name} is not exported by the kit`);
    }
  }

  for (const [, name] of text.matchAll(/NicerUI\.([A-Za-z]\w*)/g)) {
    if (name && !exports.has(name)) {
      problems.push(`NicerUI.${name} does not exist`);
    }
  }

  for (const [, name] of text.matchAll(/const \{([^}]+)\} = NicerUI/g)) {
    for (const member of (name ?? "").split(",").map((part) => part.trim())) {
      if (member && !exports.has(member)) {
        problems.push(`NicerUI.${member} does not exist`);
      }
    }
  }

  return [...new Set(problems)].map((problem) => `${file}: ${problem}`);
};

const tokensCss = (tokens: Token[], version: string) => {
  const light = tokens
    .map((token) => `  ${token.name}: ${token.light};`)
    .join("\n");

  const dark = tokens
    .filter((token) => token.dark !== null)
    .map((token) => `  ${token.name}: ${token.dark};`)
    .join("\n");

  return `/* @nicertravel/ui ${version}: every design token, generated from src/styles/styles.sass.
   kit.css already holds these; this file is for reading or for a page without the kit. */
:root {
${light}
}

.dark {
${dark}
}
`;
};

const tokenSection = (tokens: Token[]) =>
  tokenGroups
    .map((group) => {
      const members = tokens.filter(
        (token) => groupOf(token.name) === group.id
      );

      const themed = members.some((token) => token.dark !== null);

      const rows = members
        .map((token) =>
          themed
            ? `| \`${token.name}\` | ${cell(token.lightResolved)} | ${cell(token.dark === null ? "same" : token.darkResolved)} |`
            : `| \`${token.name}\` | ${cell(token.lightResolved)} |`
        )
        .join("\n");

      const head = themed
        ? "| Token | Light | Dark |\n| --- | --- | --- |"
        : "| Token | Value |\n| --- | --- |";

      return `### ${group.label}\n\n${group.note}\n\n${head}\n${rows}`;
    })
    .join("\n\n");

const componentsMd = (inventory: Inventory, cards: Card[], version: string) => {
  const cardOf = (name: string) =>
    cards.find((card) => card.covers.includes(name));

  const index = inventory.components
    .map((component) => {
      const card = cardOf(component.name);

      return `| [\`${component.name}\`](#${component.name.toLowerCase()}) | ${cell(component.description.split("\n")[0] ?? "")} | ${card ? `\`preview/${card.file}\`` : "none"} |`;
    })
    .join("\n");

  const sections = inventory.components
    .map((component) => {
      const props = component.props
        .map(
          (prop) =>
            `| \`${prop.name}\` | \`${cell(prop.type)}\` | ${prop.optional ? "" : "yes"} | ${cell(prop.description)} |`
        )
        .join("\n");

      const table = props
        ? `| Prop | Type | Required | What |\n| --- | --- | --- | --- |\n${props}`
        : "No props of its own.";

      const inherited =
        component.inheritedProps > 0
          ? `\n\nAlso takes the ${component.inheritedProps} attributes of the element it renders.`
          : "";

      return `## ${component.name}\n\n${component.description || "No description in the source."}\n\n${table}${inherited}`;
    })
    .join("\n\n");

  const others = (["context", "function", "type", "value"] as const)
    .map((kind) => {
      const items = inventory.others.filter((other) => other.kind === kind);

      if (items.length === 0) {
        return "";
      }

      return `### ${kind[0]?.toUpperCase()}${kind.slice(1)}s\n\n${items
        .map(
          (other) =>
            `- \`${other.name}\`${other.description ? `: ${other.description.split("\n")[0] ?? ""}` : ""}`
        )
        .join("\n")}`;
    })
    .filter(Boolean)
    .join("\n\n");

  return `# Components of @nicertravel/ui ${version}

Every component the kit exports, on \`window.NicerUI\` in \`kit.js\` and in the npm package.
Only each component's own props are listed; the card is where to see it.

| Component | What it is for | Card |
| --- | --- | --- |
${index}

${sections}

## Other exports

${others}
`;
};

export const buildDocs = (input: DocsInput): Docs => {
  const { cards, css, inventory, version } = input;

  const values = {
    cdn: cdnBase(version),
    componentCount: String(inventory.components.length),
    iconCount: String(css.icons.length),
    reactVersion: JSON.parse(
      readFileSync(
        path.resolve(root, "node_modules/react/package.json"),
        "utf-8"
      )
    ).version as string,
    tokenCount: String(css.tokens.length),
    version,
  };

  const guides = GUIDES.map((name) => ({
    name,
    text: fill(readGuide(name), values),
  }));

  const skill = fill(readGuide("skill"), values);

  const problems = [
    ...checkProse("skill.md", skill, input),
    ...guides.flatMap(({ name, text }) =>
      checkProse(`${name}.md`, text, input)
    ),
  ];

  if (problems.length > 0) {
    throw new Error(
      `The guidance names what this release does not have:\n${problems.join("\n")}`
    );
  }

  const groups = [...new Set(cards.map((card) => card.group))];

  const readme = `# Nicer design system ${version}

Generated from \`nicertravel/ui\` ${version}. \`SKILL.md\` says where to start; this file holds
the rules, then every token. Components and their props are in \`components.md\`.

${guides.map(({ text }) => text.trim()).join("\n\n")}

## Tokens

${css.tokens.length} tokens, ${css.tokens.filter((token) => token.dark !== null).length} of them redefined under \`.dark\`. \`tokens.css\` holds them as written in the source.

${tokenSection(css.tokens)}

## Preview cards

${groups
  .map(
    (group) =>
      `- **${group}:** ${cards
        .filter((card) => card.group === group)
        .map((card) => `\`preview/${card.file}\``)
        .join(", ")}`
  )
  .join("\n")}
`;

  return {
    "README.md": readme,
    "SKILL.md": skill,
    "classes.json": `${JSON.stringify(css.classes, null, 2)}\n`,
    "components.json": `${JSON.stringify({ version, ...inventory }, null, 2)}\n`,
    "components.md": componentsMd(inventory, cards, version),
    "icons.json": `${JSON.stringify(
      css.icons.map((icon) => ({
        kind: icon.glyph === "mask" ? "mask" : "glyph",
        name: icon.name,
      })),
      null,
      2
    )}\n`,
    "tokens.css": tokensCss(css.tokens, version),
    "tokens.json": `${JSON.stringify(
      css.tokens.map((token) => ({
        group: groupOf(token.name),
        kind: kindOf(token),
        ...token,
      })),
      null,
      2
    )}\n`,
  };
};
