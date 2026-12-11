import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import { rolldown } from "vite/rolldown";

import { tokenGroups } from "../config/token-groups.ts";
import type { CssResult, Token } from "./css.ts";
import { paths, root } from "./paths.ts";

export interface Card {
  file: string;
  group: string;
  name: string;
  subtitle: string;
  viewport: string;
  /** Components the card shows (component cards only). */
  covers: string[];
  /** `.ui-*` classes the card's markup uses (pattern cards only). */
  classes: string[];
}

const MARKER = /^(?:\/\/|<!--)\s*@dsCard\s+(.+?)\s*(?:-->)?$/;
const ATTRIBUTE = /(\w+)="([^"]*)"/g;

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const parseMarker = (line: string, file: string) => {
  const match = MARKER.exec(line.trim());

  if (!match?.[1]) {
    throw new Error(`${file}: no valid @dsCard marker`);
  }

  const attributes = Object.fromEntries(
    [...match[1].matchAll(ATTRIBUTE)].map((found) => [
      found[1] ?? "",
      found[2] ?? "",
    ])
  );

  for (const required of ["group", "name", "viewport"]) {
    if (!attributes[required]) {
      throw new Error(`${file}: the @dsCard marker has no ${required}`);
    }
  }

  if (!/^\d+x\d+$/.test(attributes.viewport ?? "")) {
    throw new Error(`${file}: viewport must read WIDTHxHEIGHT`);
  }

  return attributes as Record<string, string>;
};

/** The marker Claude Design indexes, on the line after the doctype. */
const markerLine = (card: Card) => {
  for (const value of [card.group, card.name, card.subtitle]) {
    if (/["<>]/.test(value)) {
      throw new Error(
        `${card.file}: marker text cannot hold " < or >: ${value}`
      );
    }
  }

  return `<!-- @dsCard group="${card.group}" name="${card.name}" subtitle="${card.subtitle}" viewport="${card.viewport}" -->`;
};

const page = (card: Card, body: string, script = "") =>
  [
    "<!DOCTYPE html>",
    markerLine(card),
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8" />',
    `<title>${escapeHtml(card.name)}</title>`,
    '<link rel="stylesheet" href="../kit.css" data-nicer-kit-css />',
    '<link rel="stylesheet" href="_card.css" />',
    script ? '<script src="../kit.js"></script>' : "",
    "</head>",
    `<body class="light">`,
    body,
    script ? `<script>\n${script}\n</script>` : "",
    // A card opened with ?theme=dark shows the dark theme (the gallery's toggle).
    '<script>if (new URLSearchParams(location.search).get("theme") === "dark") { document.body.classList.replace("light", "dark"); }</script>',
    "</body>",
    "</html>",
    "",
  ]
    .filter(Boolean)
    .join("\n");

// --- Foundation cards, generated from the tokens -----------------------------

// Fixed geometry, so a foundation card's viewport is computed, never guessed.
// Keep these in step with _card.css: body padding 20, .stack gap 16, a t-xxs note
// line 20, swatch 76 (40 chip + 4 + two 16px lines) in rows 12 apart, token rows
// 32 high and 8 apart, icon rows 24 high and 8 apart.
const CARD_WIDTH = 760;

const frame = (...blocks: number[]) =>
  `${CARD_WIDTH}x${40 + blocks.reduce((sum, height) => sum + height, 0) + 16 * (blocks.length - 1)}`;

const NOTE = 20;

const rowsHeight = (
  count: number,
  perRow: number,
  height: number,
  gap: number
) => {
  const rows = Math.ceil(count / perRow);

  return rows * height + Math.max(rows - 1, 0) * gap;
};

const SWATCHES_PER_ROW = 6;
const ICONS_PER_ROW = 4;

const swatch = (token: Token) =>
  `<div class="swatch"><figure style="background: var(${token.name})"></figure><span class="t-xxxs">${token.name}<br />${escapeHtml(token.lightResolved)}</span></div>`;

const swatches = (tokens: Token[]) =>
  `<div class="swatches">${tokens.map((token) => swatch(token)).join("")}</div>`;

const swatchesHeight = (count: number) =>
  rowsHeight(count, SWATCHES_PER_ROW, 76, 12);

/** A themed token flips with .dark: one row each, its light and dark value side by side. */
// The light column keeps its light values when the page itself is dark: only .dark
// redefines tokens, so the light cells pin every themed token to its light value.
const tokenTable = (tokens: Token[], all: Token[]) =>
  `<style>.token-value.light { ${all
    .filter((token) => token.dark !== null)
    .map((token) => `${token.name}: ${token.lightResolved};`)
    .join(
      " "
    )} }</style><div class="token-table"><span class="label t-xxxs">Token</span><span class="label t-xxxs">Light</span><span class="label t-xxxs">Dark</span>${tokens
    .map(
      (token) =>
        `<span class="t-xxxs">${token.name}</span>${(["light", "dark"] as const)
          .map(
            (theme) =>
              `<span class="token-value ${theme} t-xxxs"><figure style="background: var(${token.name})"></figure>${escapeHtml(theme === "dark" ? token.darkResolved : token.lightResolved)}</span>`
          )
          .join("")}`
    )
    .join("")}</div>`;

const tokenTableHeight = (count: number) =>
  16 + 8 + count * 32 + Math.max(count - 1, 0) * 8;

const groupTokens = (tokens: Token[], id: string) => {
  const group = tokenGroups.find((candidate) => candidate.id === id);

  return group
    ? tokens.filter((token) => groupOf(token.name) === group.id)
    : [];
};

export const groupOf = (name: string) =>
  tokenGroups.find((group) => group.match.test(name))?.id;

const foundationCards = (css: CssResult) => {
  const cards: { card: Card; body: string }[] = [];

  const add = (
    file: string,
    group: string,
    name: string,
    subtitle: string,
    viewport: string,
    body: string
  ) =>
    cards.push({
      body,
      card: { classes: [], covers: [], file, group, name, subtitle, viewport },
    });

  for (const group of tokenGroups.filter(
    (candidate) => !["easing", "radius"].includes(candidate.id)
  )) {
    const tokens = groupTokens(css.tokens, group.id);
    const themed = tokens.some((token) => token.dark !== null);
    add(
      `colors-${group.id}.html`,
      "Colors",
      group.label,
      group.note,
      frame(
        NOTE,
        themed ? tokenTableHeight(tokens.length) : swatchesHeight(tokens.length)
      ),
      `<div class="stack"><p class="t-xxs label">${escapeHtml(group.note)}</p>${themed ? tokenTable(tokens, css.tokens) : swatches(tokens)}</div>`
    );
  }

  add(
    "type-scale.html",
    "Type",
    "Type scale",
    "t-xxxl to t-xxxs: the only font sizes; Inter for everything",
    "760x620",
    css.textStyles
      .map(
        (style) =>
          `<div class="row"><span class="label t-xxxs">${style.className} · ${style.fontSize} / ${style.lineHeight}</span><span class="${style.className}">Trips worth taking</span></div>`
      )
      .join("")
  );
  add(
    "type-fonts.html",
    "Type",
    "Fonts",
    "Inter for the interface, The Seasons (.brand) only where a design shows it, icomoon for icons",
    "760x220",
    `<div class="row"><span class="label t-xxxs">Inter</span><span class="t-m">Create trip</span></div><div class="row"><span class="label t-xxxs">The Seasons · .brand</span><span class="t-m brand">Lisbon in March</span></div><div class="row"><span class="label t-xxxs">icomoon</span><i class="ui-icon icon-plane t-m"></i><i class="ui-icon icon-lodging t-m"></i><i class="ui-icon icon-car t-m"></i></div>`
  );

  const radii = groupTokens(css.tokens, "radius");
  add(
    "radii.html",
    "Spacing",
    "Radii",
    "--nicerRadiusS/M/L, which an agency theme can override",
    "760x180",
    `<div class="row">${radii
      .map(
        (token) =>
          `<div class="col"><div class="panel" style="border-radius: var(${token.name}); width: 120px; height: 72px"></div><span class="label t-xxxs">${token.name} · ${token.lightResolved}</span></div>`
      )
      .join("")}</div>`
  );

  const easings = groupTokens(css.tokens, "easing");
  add(
    "motion.html",
    "Motion",
    "Easings",
    "easeOutExpo for panels and content, easeOutBack for overlays and knobs",
    "760x180",
    `<style>@keyframes slide { from { transform: translateX(0) } to { transform: translateX(480px) } } .dot { width: 16px; height: 16px; border-radius: 50%; background: var(--highlight); animation: slide 1.2s infinite alternate }</style>${easings
      .map(
        (token) =>
          `<div class="col"><span class="label t-xxxs">${token.name} · ${token.lightResolved}</span><div class="dot" style="animation-timing-function: var(${token.name})"></div></div>`
      )
      .join("")}`
  );

  const iconChunks = [
    css.icons.filter((icon) => icon.name.startsWith("misc-")),
    css.icons.filter((icon) => !icon.name.startsWith("misc-")),
  ];

  for (const [index, icons] of iconChunks.entries()) {
    const name = index === 0 ? "Icons · misc (small inline controls)" : "Icons";
    add(
      `icons-${index === 0 ? "misc" : "main"}.html`,
      "Brand",
      name,
      `${icons.length} glyphs, as Icon's name or the icon-NAME class beside ui-icon`,
      frame(rowsHeight(icons.length, ICONS_PER_ROW, 24, 8)),
      `<div class="icon-grid">${icons
        .map(
          (icon) =>
            `<div class="icon-cell"><i class="ui-icon icon-${icon.name}"></i><span class="t-xxxs label">${icon.name}</span></div>`
        )
        .join("")}</div>`
    );
  }

  return cards;
};

// --- Component cards: TSX compiled against window.NicerUI ---------------------

const GLOBALS: Record<string, string> = {
  "@nicertravel/ui": "NicerUI",
  "nicer-kit": "NicerUI",
  react: "NicerUI.React",
  "react-dom": "NicerUI.ReactDOM",
  "react-dom/client": "NicerUI.ReactDOM",
  "react/jsx-runtime": "NicerUI.jsxRuntime",
  "styled-components": "NicerUI.styled",
};

const ENTRY = "\0card-entry";

const compileCard = async (file: string) => {
  const bundle = await rolldown({
    external: Object.keys(GLOBALS),
    input: ENTRY,
    logLevel: "warn",
    moduleTypes: { ".jpg": "dataurl", ".png": "dataurl", ".svg": "dataurl" },
    onLog: (_level, log) => {
      throw new Error(`${path.basename(file)}: ${log.message}`);
    },
    plugins: [
      {
        load: (id) =>
          id === ENTRY
            ? [
                'import { createElement } from "react";',
                'import { render } from "nicer-kit";',
                `import Card from ${JSON.stringify(file)};`,
                'const theme = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";',
                'render(createElement(Card), "#root", { theme });',
              ].join("\n")
            : null,
        name: "card-entry",
        resolveId: (id) => (id === ENTRY ? ENTRY : null),
      },
    ],
    resolve: {
      tsconfigFilename: path.resolve(root, "tsconfig.design-system.json"),
    },
    transform: { jsx: { runtime: "automatic" } },
  });

  try {
    const { output } = await bundle.generate({
      format: "iife",
      globals: GLOBALS,
      minify: true,
    });

    const [chunk] = output;

    if (!chunk || chunk.type !== "chunk") {
      throw new Error(`${path.basename(file)}: no output`);
    }

    return chunk.code;
  } finally {
    await bundle.close();
  }
};

const IMPORTED =
  /import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*"@nicertravel\/ui"/g;

const componentCards = async () => {
  const folder = path.resolve(paths.cards, "components");

  const files = readdirSync(folder)
    .filter((file) => file.endsWith(".card.tsx"))
    .toSorted();

  const cards: { card: Card; source: string }[] = [];

  for (const file of files) {
    const source = path.resolve(folder, file);
    const text = readFileSync(source, "utf-8");

    const attributes = parseMarker(
      text.split("\n").find((line) => line.includes("@dsCard")) ?? "",
      file
    );

    const covers = (attributes.covers ?? "").split(/\s+/).filter(Boolean);

    const imported = new Set(
      [...text.matchAll(IMPORTED)].flatMap((match) =>
        (match[1] ?? "")
          .split(",")
          .map((name) => name.trim().replace(/^type\s+/, ""))
      )
    );

    const missing = covers.filter((name) => !imported.has(name));

    if (missing.length > 0) {
      throw new Error(
        `${file}: covers ${missing.join(", ")} without importing it`
      );
    }

    cards.push({
      card: {
        classes: [],
        covers,
        file: file.replace(/\.card\.tsx$/, ".html"),
        group: attributes.group ?? "",
        name: attributes.name ?? "",
        subtitle: attributes.subtitle ?? "",
        viewport: attributes.viewport ?? "",
      },
      source,
    });
  }

  // Each card is its own small bundle: compile them side by side.
  return Promise.all(
    cards.map(async ({ card, source }) => ({
      card,
      script: await compileCard(source),
    }))
  );
};

const patternCards = () => {
  const folder = path.resolve(paths.cards, "patterns");

  return readdirSync(folder)
    .filter((file) => file.endsWith(".card.html"))
    .toSorted()
    .map((file) => {
      const [first = "", ...rest] = readFileSync(
        path.resolve(folder, file),
        "utf-8"
      ).split("\n");

      const attributes = parseMarker(first, file);
      const body = rest.join("\n");

      return {
        body,
        card: {
          classes: [
            ...new Set(
              [...body.matchAll(/\bui-[a-z][\w-]*/g)].map((match) => match[0])
            ),
          ],
          covers: [],
          file: `pattern-${file.replace(/\.card\.html$/, ".html")}`,
          group: attributes.group ?? "",
          name: attributes.name ?? "",
          subtitle: attributes.subtitle ?? "",
          viewport: attributes.viewport ?? "",
        },
      };
    });
};

const gallery = (cards: Card[], version: string) => {
  const groups = [...new Set(cards.map((card) => card.group))];

  const frames = groups
    .map(
      (group) =>
        `<section><h2 class="t-s">${escapeHtml(group)}</h2>${cards
          .filter((card) => card.group === group)
          .map((card) => {
            const [width, height] = card.viewport.split("x");

            return `<figure><figcaption class="t-xxs"><b>${escapeHtml(card.name)}</b> · ${escapeHtml(card.subtitle)}</figcaption><iframe loading="lazy" src="preview/${card.file}" data-src="preview/${card.file}" width="${width}" height="${height}" title="${escapeHtml(card.name)}"></iframe></figure>`;
          })
          .join("")}</section>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Nicer design system ${version}</title>
<link rel="stylesheet" href="kit.css" />
<style>
body { padding: 24px; display: flex; flex-direction: column; gap: 24px; }
header { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
section { display: flex; flex-direction: column; gap: 16px; }
figure { margin: 0; display: flex; flex-direction: column; gap: 8px; max-width: 100%; }
iframe { box-sizing: content-box; max-width: 100%; border: 1px solid var(--borderSoft); border-radius: var(--nicerRadiusM); background: var(--bgPrimary); }
</style>
</head>
<body class="light">
<header><h1 class="t-m">Nicer design system <span class="label">${version}</span></h1><label class="t-xs"><input id="dark" type="checkbox" /> Dark</label></header>
${frames}
<script>
document.getElementById("dark").addEventListener("change", (event) => {
  const dark = event.target.checked;
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("light", !dark);
  for (const frame of document.querySelectorAll("iframe")) {
    frame.src = frame.dataset.src + (dark ? "?theme=dark" : "");
  }
});
</script>
</body>
</html>
`;
};

export const buildCards = async (css: CssResult, version: string) => {
  const preview = path.resolve(paths.out, "preview");
  mkdirSync(preview, { recursive: true });
  copyFileSync(
    path.resolve(paths.cards, "_card.css"),
    path.resolve(preview, "_card.css")
  );

  const cards: Card[] = [];

  for (const { card, body } of foundationCards(css)) {
    writeFileSync(
      path.resolve(preview, card.file),
      page(card, `<div class="stack">${body}</div>`)
    );
    cards.push(card);
  }

  for (const { card, script } of await componentCards()) {
    writeFileSync(
      path.resolve(preview, card.file),
      page(card, '<div id="root"></div>', script)
    );
    cards.push(card);
  }

  for (const { card, body } of patternCards()) {
    writeFileSync(
      path.resolve(preview, card.file),
      page(card, `<div class="stack">${body}</div>`)
    );
    cards.push(card);
  }

  writeFileSync(path.resolve(paths.out, "index.html"), gallery(cards, version));

  return cards;
};
